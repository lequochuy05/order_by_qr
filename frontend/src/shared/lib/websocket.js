import { Client } from '@stomp/stompjs';
import {
  getAccessToken,
  isAccessTokenExpiringSoon,
  refreshAccessToken,
} from '@shared/api/httpClient.js';

export const resolveBrokerUrl = (rawUrl, locationLike = typeof window !== 'undefined' ? window.location : null) => {
  const candidate = String(rawUrl || '/ws').trim() || '/ws';
  if (/^wss?:\/\//i.test(candidate)) {
    return candidate;
  }
  if (/^https?:\/\//i.test(candidate)) {
    return candidate.replace(/^http/i, 'ws');
  }
  if (!locationLike?.host) {
    return candidate;
  }
  const protocol = locationLike.protocol === 'https:' ? 'wss:' : 'ws:';
  const normalizedPath = candidate.startsWith('/') ? candidate : `/${candidate}`;
  return `${protocol}//${locationLike.host}${normalizedPath}`;
};

export class WebSocketService {
  constructor({ name = 'websocket', authenticated = false, createClient = null } = {}) {
    this.name = name;
    this.authenticated = authenticated;
    this.createClient = createClient;
    this.client = null;
    this.connected = false;
    this.statusListeners = new Set();
    // Multiplexed per-topic registry: topic -> { listeners: Set<{ callback }>, stompSubscription }
    this.topicChannels = new Map();
  }

  canConnect() {
    return !this.authenticated || Boolean(getAccessToken());
  }

  connect() {
    if (this.client?.active) return true;
    if (!this.canConnect()) {
      this.connected = false;
      this.notifyStatusChange();
      return false;
    }

    const wsUrl = import.meta.env?.VITE_WS_URL || '/ws';

    const clientOptions = {
      brokerURL: resolveBrokerUrl(wsUrl),
      connectHeaders: this.getConnectHeaders(),
      beforeConnect: async (stompClient) => {
        if (this.authenticated && isAccessTokenExpiringSoon()) {
          try {
            await refreshAccessToken();
          } catch (refreshError) {
            throw new Error(
              `${this.name} WebSocket token refresh failed: ${refreshError?.message || 'unauthorized'}`,
            );
          }
        }
        if (!this.canConnect()) {
          throw new Error(`${this.name} WebSocket requires an access token`);
        }
        stompClient.connectHeaders = this.getConnectHeaders();
      },
      reconnectDelay: 5000,
      heartbeatIncoming: 10000,
      heartbeatOutgoing: 10000,
      onConnect: () => {
        if (this.client !== client) return;
        this.connected = true;
        this.resubscribeAllActiveTopics();
        this.notifyStatusChange();
      },
      onDisconnect: () => {
        if (this.client !== client) return;
        this.connected = false;
        this.clearPhysicalSubscriptions();
        this.notifyStatusChange();
      },
      onWebSocketClose: () => {
        if (this.client !== client) return;
        this.connected = false;
        this.clearPhysicalSubscriptions();
        this.notifyStatusChange();
      },
      onStompError: (frame) => {
        if (this.client !== client) return;
        console.error(`${this.name} WebSocket broker error:`, frame.headers?.message || frame.body);
      },
    };

    const client = this.createClient ? this.createClient(clientOptions) : new Client(clientOptions);
    this.client = client;
    client.activate();
    return true;
  }

  reconnect() {
    this.disconnect({ clearQueued: false });
    return this.connect();
  }

  isConnected() {
    return this.connected && Boolean(this.client?.connected);
  }

  isActive() {
    return Boolean(this.client?.active);
  }

  notifyStatusChange() {
    const status = this.isConnected();
    this.statusListeners.forEach((listener) => listener(status));
  }

  addConnectListener(listener) {
    if (typeof listener !== 'function') return () => {};
    this.statusListeners.add(listener);
    return () => this.statusListeners.delete(listener);
  }

  getConnectHeaders() {
    if (!this.authenticated) return {};
    const token = getAccessToken();
    return token ? { Authorization: `Bearer ${token}` } : {};
  }

  ensureTopicSubscribed(topic, channel) {
    if (!this.isConnected() || !channel || channel.listeners.size === 0 || channel.stompSubscription) {
      return;
    }

    const subscription = this.client.subscribe(topic, (message) => {
      let parsedPayload;
      try {
        parsedPayload = JSON.parse(message.body);
      } catch {
        parsedPayload = message.body; // Fallback cho non-JSON message
      }

      const listenersSnapshot = [...channel.listeners];
      listenersSnapshot.forEach((entry) => {
        try {
          entry.callback(parsedPayload);
        } catch (callbackError) {
          console.error(`[WebSocketService] Callback error on topic ${topic}:`, callbackError);
        }
      });
    });

    channel.stompSubscription = subscription;
  }

  resubscribeAllActiveTopics() {
    this.topicChannels.forEach((channel, topic) => {
      if (channel.listeners.size > 0) {
        this.ensureTopicSubscribed(topic, channel);
      }
    });
  }

  clearPhysicalSubscriptions() {
    this.topicChannels.forEach((channel) => {
      channel.stompSubscription = null;
    });
  }

  subscribe(topic, callback) {
    if (!topic || typeof callback !== 'function') return null;

    let channel = this.topicChannels.get(topic);
    if (!channel) {
      channel = { listeners: new Set(), stompSubscription: null };
      this.topicChannels.set(topic, channel);
    }

    const entry = { callback };
    channel.listeners.add(entry);

    if (this.isConnected()) {
      this.ensureTopicSubscribed(topic, channel);
    }

    let unsubscribed = false;
    return {
      unsubscribe: () => {
        if (unsubscribed) return;
        unsubscribed = true;

        const currentChannel = this.topicChannels.get(topic);
        if (!currentChannel) return;

        currentChannel.listeners.delete(entry);
        if (currentChannel.listeners.size === 0) {
          if (currentChannel.stompSubscription) {
            try {
              currentChannel.stompSubscription.unsubscribe();
            } catch {
              // Ignored if socket is already closed or closing
            }
            currentChannel.stompSubscription = null;
          }
          this.topicChannels.delete(topic);
        }
      },
    };
  }

  disconnect({ clearQueued = true, clearListeners = false } = {}) {
    this.topicChannels.forEach((channel) => {
      if (channel.stompSubscription) {
        try {
          channel.stompSubscription.unsubscribe();
        } catch {
          // Ignored during disconnection cleanup
        }
        channel.stompSubscription = null;
      }
    });
    if (clearQueued) {
      this.topicChannels.clear();
    }
    this.connected = false;
    if (clearListeners) {
      this.statusListeners.clear();
    }
    if (this.client) {
      this.client.deactivate();
      this.client = null;
    }
    this.notifyStatusChange();
  }
}

export const publicWsService = new WebSocketService({ name: 'public', authenticated: false });
export const adminWsService = new WebSocketService({ name: 'admin', authenticated: true });

export default publicWsService;

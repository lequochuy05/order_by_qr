import assert from 'node:assert/strict';
import test from 'node:test';

import { WebSocketService } from '../../src/shared/lib/websocket.js';

function createMockStompHarness() {
  const subscribeCalls = [];
  const unsubscribeCalls = [];
  const activeTopics = new Map();
  let clientCounter = 0;

  const createClient = (options) => {
    clientCounter += 1;
    const id = clientCounter;
    const client = {
      id,
      active: false,
      connected: false,
      activate() {
        this.active = true;
      },
      deactivate() {
        this.active = false;
        this.connected = false;
      },
      subscribe(topic, handler) {
        subscribeCalls.push({ clientId: id, topic });
        const sub = {
          topic,
          handler,
          unsubscribe() {
            unsubscribeCalls.push({ clientId: id, topic });
            if (activeTopics.get(topic) === sub) {
              activeTopics.delete(topic);
            }
          },
        };
        activeTopics.set(topic, sub);
        return sub;
      },
    };
    client._options = options;
    return client;
  };

  return {
    createClient,
    subscribeCalls,
    unsubscribeCalls,
    activeTopics,
    simulateConnect(service) {
      service.client.connected = true;
      service.client._options.onConnect();
    },
    simulateClose(service) {
      service.client.connected = false;
      service.client._options.onWebSocketClose();
    },
    emitMessage(topic, payload) {
      const sub = activeTopics.get(topic);
      assert.ok(sub, `Expected active STOMP subscription for ${topic}`);
      sub.handler({ body: typeof payload === 'string' ? payload : JSON.stringify(payload) });
    },
  };
}

test('GC-REM-02 (Tests 1-5, 9, 10): multiplexes multiple subscribers per topic onto 1 physical STOMP subscription and cleans up on last unmount', () => {
  const harness = createMockStompHarness();
  const service = new WebSocketService({
    name: 'test-public',
    authenticated: false,
    createClient: harness.createClient,
  });

  service.connect();
  harness.simulateConnect(service);

  const receivedA = [];
  const receivedB = [];

  // Test 1 & 2: Two components subscribe to the same topic -> 1 physical STOMP SUBSCRIBE
  const subA = service.subscribe('/topic/orders', (msg) => receivedA.push(msg));
  const subB = service.subscribe('/topic/orders', (msg) => receivedB.push(msg));

  assert.equal(harness.subscribeCalls.length, 1);
  assert.equal(harness.subscribeCalls[0].topic, '/topic/orders');

  // Test 3 & 10: Both receive event exactly once
  harness.emitMessage('/topic/orders', { event: 'ORDER_CREATED', orderId: 101 });
  assert.deepEqual(receivedA, [{ event: 'ORDER_CREATED', orderId: 101 }]);
  assert.deepEqual(receivedB, [{ event: 'ORDER_CREATED', orderId: 101 }]);

  // Test 4 & 9: Component A unmounts; physical subscription stays open and B still receives
  subA.unsubscribe();
  subA.unsubscribe(); // Idempotent unsubscribe
  assert.equal(harness.unsubscribeCalls.length, 0);

  harness.emitMessage('/topic/orders', { event: 'ORDER_UPDATED', orderId: 101 });
  assert.equal(receivedA.length, 1);
  assert.equal(receivedB.length, 2);

  // Test 5: Last component (B) unmounts -> physical STOMP subscription unsubscribed
  subB.unsubscribe();
  assert.equal(harness.unsubscribeCalls.length, 1);
  assert.equal(harness.activeTopics.size, 0);
});

test('GC-REM-02 (Test 6): reconnect re-subscribes each active topic exactly once without duplicates', () => {
  const harness = createMockStompHarness();
  const service = new WebSocketService({
    name: 'test-reconnect',
    authenticated: false,
    createClient: harness.createClient,
  });

  const receivedA = [];
  const receivedB = [];

  // Queued before connect completes
  service.connect();
  service.subscribe('/topic/orders', (msg) => receivedA.push(msg));
  service.subscribe('/topic/orders', (msg) => receivedB.push(msg));

  harness.simulateConnect(service);
  assert.equal(harness.subscribeCalls.length, 1);

  // Simulate socket drop + automatic STOMP reconnect
  harness.simulateClose(service);
  harness.simulateConnect(service);

  assert.equal(harness.subscribeCalls.length, 2);
  harness.emitMessage('/topic/orders', { event: 'AFTER_RECONNECT' });
  assert.equal(receivedA.length, 1);
  assert.equal(receivedB.length, 1);

  // Simulate explicit service.reconnect()
  service.reconnect();
  harness.simulateConnect(service);
  assert.equal(harness.subscribeCalls.length, 3);
  harness.emitMessage('/topic/orders', { event: 'AFTER_MANUAL_RECONNECT' });
  assert.equal(receivedA.length, 2);
  assert.equal(receivedB.length, 2);
});

test('GC-REM-02 (Test 7 & 8): logout disconnect cleans up all subscriptions and multiple distinct topics stay isolated', () => {
  const harness = createMockStompHarness();
  const service = new WebSocketService({
    name: 'test-multi-topic',
    authenticated: false,
    createClient: harness.createClient,
  });

  service.connect();
  harness.simulateConnect(service);

  const ordersMsgs = [];
  const kitchenMsgs = [];
  const subOrders = service.subscribe('/topic/orders', (m) => ordersMsgs.push(m));
  const subKitchen = service.subscribe('/topic/kitchen', (m) => kitchenMsgs.push(m));

  assert.equal(harness.subscribeCalls.length, 2);
  harness.emitMessage('/topic/orders', { id: 1 });
  harness.emitMessage('/topic/kitchen', { id: 2 });
  assert.deepEqual(ordersMsgs, [{ id: 1 }]);
  assert.deepEqual(kitchenMsgs, [{ id: 2 }]);

  // Unsubscribing /topic/orders does not affect /topic/kitchen
  subOrders.unsubscribe();
  assert.equal(harness.unsubscribeCalls.length, 1);
  assert.equal(harness.activeTopics.has('/topic/kitchen'), true);

  // Logout disconnect clears remaining subscriptions & topicChannels
  service.disconnect();
  assert.equal(harness.unsubscribeCalls.length, 2);
  assert.equal(service.topicChannels.size, 0);
  assert.equal(service.isConnected(), false);

  // Reconnecting after logout should not revive old pre-logout subscriptions
  service.connect();
  harness.simulateConnect(service);
  assert.equal(harness.subscribeCalls.length, 2);
  subKitchen.unsubscribe();
});

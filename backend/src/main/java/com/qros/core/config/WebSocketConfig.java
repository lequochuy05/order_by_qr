package com.qros.core.config;

import com.qros.shared.config.AppProperties;
import com.qros.shared.security.CorsOrigins;
import com.qros.shared.security.JwtService;
import com.qros.shared.security.PasswordVersionedUserDetails;
import com.qros.shared.security.TokenBlacklistService;
import com.qros.shared.security.UserAccountValidator;
import com.qros.shared.security.UserTokenVersionLookup;
import java.util.Collection;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.concurrent.Executors;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.lang.NonNull;
import org.springframework.messaging.Message;
import org.springframework.messaging.MessageChannel;
import org.springframework.messaging.simp.SimpMessageType;
import org.springframework.messaging.simp.config.ChannelRegistration;
import org.springframework.messaging.simp.config.MessageBrokerRegistry;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.messaging.support.ChannelInterceptor;
import org.springframework.messaging.support.MessageHeaderAccessor;
import org.springframework.scheduling.TaskScheduler;
import org.springframework.scheduling.concurrent.ConcurrentTaskScheduler;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.access.hierarchicalroles.RoleHierarchy;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.web.socket.CloseStatus;
import org.springframework.web.socket.WebSocketSession;
import org.springframework.web.socket.config.annotation.EnableWebSocketMessageBroker;
import org.springframework.web.socket.config.annotation.StompEndpointRegistry;
import org.springframework.web.socket.config.annotation.WebSocketMessageBrokerConfigurer;
import org.springframework.web.socket.config.annotation.WebSocketTransportRegistration;
import org.springframework.web.socket.handler.WebSocketHandlerDecorator;
import org.springframework.web.socket.messaging.StompSubProtocolErrorHandler;

/**
 * WebSocketConfig - Configures WebSocket message broker and STOMP endpoints.
 * Enables real-time communication for order updates.
 */
@Configuration
@EnableWebSocketMessageBroker
public class WebSocketConfig implements WebSocketMessageBrokerConfigurer {
    static final String ATTR_ACCESS_TOKEN = "qros.ws.accessToken";
    static final String ATTR_USER_ID = "qros.ws.userId";
    static final String ATTR_USER_EMAIL = "qros.ws.userEmail";

    private static final Set<String> PUBLIC_TOPICS =
            Set.of("/topic/tables", "/topic/menu", "/topic/categories", "/topic/combos", "/topic/settings");

    /** Topics requiring authenticated subscriptions. Unknown topics are denied. */
    private static final Map<String, Set<String>> PROTECTED_TOPICS = Map.of(
            "/topic/orders", Set.of("ROLE_MANAGER", "ROLE_STAFF", "ROLE_CHEF"),
            "/topic/service-requests", Set.of("ROLE_MANAGER", "ROLE_STAFF"),
            "/topic/kitchen", Set.of("ROLE_MANAGER", "ROLE_CHEF"),
            "/topic/users", Set.of("ROLE_MANAGER"),
            "/topic/vouchers", Set.of("ROLE_MANAGER", "ROLE_STAFF"),
            "/topic/promotions", Set.of("ROLE_MANAGER", "ROLE_STAFF"),
            "/topic/inventory", Set.of("ROLE_MANAGER", "ROLE_STAFF", "ROLE_CHEF"));

    private final JwtService jwtService;
    private final UserDetailsService userDetailsService;
    private final AppProperties appProperties;
    private final TokenBlacklistService tokenBlacklistService;
    private final UserTokenVersionLookup userTokenVersionLookup;
    private final WebSocketSessionRegistry webSocketSessionRegistry;
    private final RoleHierarchy roleHierarchy;

    public WebSocketConfig(
            JwtService jwtService,
            UserDetailsService userDetailsService,
            AppProperties appProperties,
            TokenBlacklistService tokenBlacklistService,
            UserTokenVersionLookup userTokenVersionLookup,
            WebSocketSessionRegistry webSocketSessionRegistry) {
        this(
                jwtService,
                userDetailsService,
                appProperties,
                tokenBlacklistService,
                userTokenVersionLookup,
                webSocketSessionRegistry,
                null);
    }

    @Autowired
    public WebSocketConfig(
            JwtService jwtService,
            UserDetailsService userDetailsService,
            AppProperties appProperties,
            TokenBlacklistService tokenBlacklistService,
            UserTokenVersionLookup userTokenVersionLookup,
            WebSocketSessionRegistry webSocketSessionRegistry,
            @Autowired(required = false) RoleHierarchy roleHierarchy) {
        this.jwtService = jwtService;
        this.userDetailsService = userDetailsService;
        this.appProperties = appProperties;
        this.tokenBlacklistService = tokenBlacklistService;
        this.userTokenVersionLookup = userTokenVersionLookup;
        this.webSocketSessionRegistry = webSocketSessionRegistry;
        this.roleHierarchy = roleHierarchy != null ? roleHierarchy : authorities -> authorities;
    }

    /**
     * Registers STOMP endpoints for WebSocket connections.
     *
     * @param registry STOMP endpoint registry
     */
    @Override
    public void registerStompEndpoints(@NonNull StompEndpointRegistry registry) {
        registry.setErrorHandler(new StompSubProtocolErrorHandler() {
            @Override
            public Message<byte[]> handleClientMessageProcessingError(
                    Message<byte[]> clientMessage, @NonNull Throwable ex) {
                Throwable root = ex;
                while (root != null && root.getCause() != null && root != root.getCause()) {
                    if (root instanceof AccessDeniedException) {
                        break;
                    }
                    root = root.getCause();
                }
                return super.handleClientMessageProcessingError(clientMessage, root != null ? root : ex);
            }
        });
        registry.addEndpoint("/ws")
                .setAllowedOrigins(CorsOrigins.parse(appProperties.getCors().getAllowedOrigins())
                        .toArray(String[]::new));
    }

    /**
     * Configures the message broker for routing messages.
     * Sets up STOMP heartbeats (10s each direction) so that dropped connections
     * are detected promptly rather than waiting for the next message send.
     *
     * @param registry Message broker registry
     */
    @Override
    public void configureMessageBroker(@NonNull MessageBrokerRegistry registry) {
        registry.enableSimpleBroker("/topic")
                .setHeartbeatValue(new long[] {10000, 10000})
                .setTaskScheduler(heartbeatScheduler());
        registry.setApplicationDestinationPrefixes("/app");
    }

    /**
     * Dedicated scheduler for STOMP heartbeat frames so broker heartbeats
     * run on their own thread and don't contend with application tasks.
     */
    @Bean
    public TaskScheduler heartbeatScheduler() {
        return new ConcurrentTaskScheduler(Executors.newSingleThreadScheduledExecutor());
    }

    @Override
    public void configureWebSocketTransport(@NonNull WebSocketTransportRegistration registration) {
        registration.addDecoratorFactory(handler -> new WebSocketHandlerDecorator(handler) {
            @Override
            public void afterConnectionEstablished(@NonNull WebSocketSession session) throws Exception {
                webSocketSessionRegistry.registerSession(session);
                super.afterConnectionEstablished(session);
            }

            @Override
            public void afterConnectionClosed(@NonNull WebSocketSession session, @NonNull CloseStatus closeStatus)
                    throws Exception {
                webSocketSessionRegistry.unregisterSession(session.getId());
                super.afterConnectionClosed(session, closeStatus);
            }
        });
    }

    /**
     * Configures the client inbound channel for WebSocket authentication.
     *
     * @param registration Channel registration
     */
    @Override
    public void configureClientInboundChannel(@NonNull ChannelRegistration registration) {
        registration.interceptors(webSocketAuthInterceptor());
    }

    /**
     * Creates and configures a ChannelInterceptor bean for WebSocket
     * authentication.
     *
     * @return ChannelInterceptor object
     */
    @Bean
    ChannelInterceptor webSocketAuthInterceptor() {
        return new ChannelInterceptor() {
            @Override
            public Message<?> preSend(@NonNull Message<?> message, @NonNull MessageChannel channel) {
                StompHeaderAccessor accessor = MessageHeaderAccessor.getAccessor(message, StompHeaderAccessor.class);
                if (accessor == null) {
                    return message;
                }

                SimpMessageType messageType = accessor.getMessageType();
                if (SimpMessageType.CONNECT.equals(messageType)) {
                    authenticateConnect(accessor);
                    return message;
                }

                if (SimpMessageType.SUBSCRIBE.equals(messageType)) {
                    authorizeSubscription(accessor);
                    return message;
                }

                if (SimpMessageType.DISCONNECT.equals(messageType)
                        || SimpMessageType.UNSUBSCRIBE.equals(messageType)
                        || SimpMessageType.HEARTBEAT.equals(messageType)
                        || messageType == null) {
                    return message;
                }

                throw new AccessDeniedException("Client WebSocket messages are not allowed");
            }
        };
    }

    /**
     * Authenticates the WebSocket connection.
     *
     * @param accessor StompHeaderAccessor object
     */
    private void authenticateConnect(StompHeaderAccessor accessor) {
        String authHeader = accessor.getFirstNativeHeader("Authorization");
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            return;
        }

        String token = authHeader.substring(7);
        if (!jwtService.isValid(token) || !"access".equals(jwtService.extractTokenType(token))) {
            throw new AccessDeniedException("Invalid WebSocket token");
        }

        if (tokenBlacklistService.isBlacklisted(token)) {
            throw new AccessDeniedException("WebSocket token has been revoked");
        }

        String email = jwtService.extractSubject(token);
        UserDetails userDetails;
        try {
            userDetails = userDetailsService.loadUserByUsername(email);
        } catch (UsernameNotFoundException ex) {
            throw new AccessDeniedException("WebSocket user account not found");
        }

        if (!isUsableAccount(userDetails)) {
            throw new AccessDeniedException("WebSocket user account is not active");
        }

        Long userId = resolveUserId(token, userDetails);
        Optional<Long> currentTokenVersion =
                userId != null ? userTokenVersionLookup.findTokenVersionByUserId(userId) : Optional.empty();
        if (currentTokenVersion.isEmpty()
                || !isFreshForPasswordVersion(token, userDetails, currentTokenVersion.get())) {
            throw new AccessDeniedException("WebSocket token has expired due to password change");
        }

        if (userDetails instanceof PasswordVersionedUserDetails versioned && versioned.isMustChangePassword()) {
            throw new AccessDeniedException("Password change required before connecting to WebSocket");
        }

        Authentication auth = new UsernamePasswordAuthenticationToken(userDetails, null, userDetails.getAuthorities());
        accessor.setUser(auth);

        Map<String, Object> sessionAttributes = accessor.getSessionAttributes();
        if (sessionAttributes != null) {
            sessionAttributes.put(ATTR_ACCESS_TOKEN, token);
            sessionAttributes.put(ATTR_USER_ID, userId);
            sessionAttributes.put(ATTR_USER_EMAIL, email);
        }
        if (accessor.getSessionId() != null) {
            webSocketSessionRegistry.bindUser(accessor.getSessionId(), email);
        }
    }

    private Long resolveUserId(String token, UserDetails userDetails) {
        if (userDetails instanceof PasswordVersionedUserDetails pwdUser && pwdUser.getUserId() != null) {
            return pwdUser.getUserId();
        }
        return jwtService.extractUserId(token);
    }

    private boolean isFreshForPasswordVersion(String token, UserDetails userDetails, long currentTokenVersion) {
        return UserAccountValidator.isFreshForPasswordVersion(token, userDetails, jwtService, currentTokenVersion);
    }

    /**
     * Authorizes the WebSocket subscription.
     *
     * @param accessor StompHeaderAccessor object
     */
    private void authorizeSubscription(StompHeaderAccessor accessor) {
        String destination = accessor.getDestination();
        if (destination == null) {
            throw new AccessDeniedException("WebSocket destination is required");
        }

        if (PUBLIC_TOPICS.contains(destination)) {
            return;
        }

        if (!PROTECTED_TOPICS.containsKey(destination)) {
            throw new AccessDeniedException("Subscription is not allowed for topic " + destination);
        }

        if (!(accessor.getUser() instanceof Authentication auth) || !auth.isAuthenticated()) {
            throw new AccessDeniedException("Authentication required for topic " + destination);
        }

        Set<String> allowedRoles = PROTECTED_TOPICS.get(destination);
        Collection<? extends GrantedAuthority> reachable =
                roleHierarchy.getReachableGrantedAuthorities(auth.getAuthorities());
        boolean allowed = reachable.stream().anyMatch(authority -> allowedRoles.contains(authority.getAuthority()));
        if (!allowed) {
            throw new AccessDeniedException("Insufficient role for topic " + destination);
        }

        verifyActiveSessionOnSubscribe(accessor);
    }

    private void verifyActiveSessionOnSubscribe(StompHeaderAccessor accessor) {
        Map<String, Object> sessionAttributes = accessor.getSessionAttributes();
        if (sessionAttributes == null || !sessionAttributes.containsKey(ATTR_ACCESS_TOKEN)) {
            return;
        }
        Object rawToken = sessionAttributes.get(ATTR_ACCESS_TOKEN);
        if (!(rawToken instanceof String token) || token.isBlank()) {
            throw new AccessDeniedException("WebSocket session has been revoked");
        }
        if (!jwtService.isValid(token)
                || !"access".equals(jwtService.extractTokenType(token))
                || tokenBlacklistService.isBlacklisted(token)) {
            throw new AccessDeniedException("WebSocket session has been revoked");
        }
        String email = sessionAttributes.get(ATTR_USER_EMAIL) instanceof String attrEmail && !attrEmail.isBlank()
                ? attrEmail
                : jwtService.extractSubject(token);
        UserDetails latestUserDetails;
        try {
            latestUserDetails = userDetailsService.loadUserByUsername(email);
        } catch (UsernameNotFoundException ex) {
            throw new AccessDeniedException("WebSocket session has been revoked");
        }
        if (!isUsableAccount(latestUserDetails)) {
            throw new AccessDeniedException("WebSocket session has been revoked");
        }
        Long userId =
                sessionAttributes.get(ATTR_USER_ID) instanceof Long id ? id : resolveUserId(token, latestUserDetails);
        Optional<Long> currentTokenVersion =
                userId != null ? userTokenVersionLookup.findTokenVersionByUserId(userId) : Optional.empty();
        if (currentTokenVersion.isEmpty()
                || !isFreshForPasswordVersion(token, latestUserDetails, currentTokenVersion.get())) {
            throw new AccessDeniedException("WebSocket session has been revoked");
        }
    }

    private boolean isUsableAccount(UserDetails userDetails) {
        return UserAccountValidator.isUsableAccount(userDetails);
    }
}

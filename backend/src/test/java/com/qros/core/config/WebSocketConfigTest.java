package com.qros.core.config;

import static org.assertj.core.api.Assertions.assertThatCode;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.qros.shared.config.AppProperties;
import com.qros.shared.security.JwtService;
import com.qros.shared.security.TokenBlacklistService;
import com.qros.shared.security.UserTokenVersionLookup;
import com.qros.shared.time.AppTime;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.Date;
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.springframework.messaging.Message;
import org.springframework.messaging.simp.SimpMessageType;
import org.springframework.messaging.simp.stomp.StompCommand;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.messaging.support.MessageBuilder;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetailsService;

class WebSocketConfigTest {
    private final JwtService jwtService = mock(JwtService.class);
    private final UserDetailsService userDetailsService = mock(UserDetailsService.class);
    private final TokenBlacklistService tokenBlacklistService = mock(TokenBlacklistService.class);
    private final UserTokenVersionLookup userTokenVersionLookup = mock(UserTokenVersionLookup.class);
    private final WebSocketSessionRegistry webSocketSessionRegistry = mock(WebSocketSessionRegistry.class);
    private final WebSocketConfig config = new WebSocketConfig(
            jwtService,
            userDetailsService,
            new AppProperties(),
            tokenBlacklistService,
            userTokenVersionLookup,
            webSocketSessionRegistry);

    @Test
    void protectedTopicRequiresAuthenticatedUser() {
        Message<byte[]> message = subscribeMessage("/topic/kitchen", null);

        assertThatThrownBy(() -> config.webSocketAuthInterceptor()
                        .preSend(message, mock(org.springframework.messaging.MessageChannel.class)))
                .isInstanceOf(AccessDeniedException.class)
                .hasMessageContaining("Authentication required");
    }

    @Test
    void protectedTopicAllowsConfiguredRole() {
        UsernamePasswordAuthenticationToken auth = new UsernamePasswordAuthenticationToken(
                "chef", null, java.util.List.of(new SimpleGrantedAuthority("ROLE_CHEF")));
        Message<byte[]> message = subscribeMessage("/topic/kitchen", auth);

        assertThatCode(() -> config.webSocketAuthInterceptor()
                        .preSend(message, mock(org.springframework.messaging.MessageChannel.class)))
                .doesNotThrowAnyException();
    }

    @Test
    void publicTopicAllowsAnonymousSubscribe() {
        Message<byte[]> message = subscribeMessage("/topic/menu", null);

        assertThatCode(() -> config.webSocketAuthInterceptor()
                        .preSend(message, mock(org.springframework.messaging.MessageChannel.class)))
                .doesNotThrowAnyException();
    }

    @Test
    void clientSendIsDenied() {
        StompHeaderAccessor accessor = StompHeaderAccessor.create(StompCommand.SEND);
        accessor.setMessageTypeIfNotSet(SimpMessageType.MESSAGE);
        accessor.setDestination("/topic/tables");
        Message<byte[]> message = MessageBuilder.createMessage(new byte[0], accessor.getMessageHeaders());

        assertThatThrownBy(() -> config.webSocketAuthInterceptor()
                        .preSend(message, mock(org.springframework.messaging.MessageChannel.class)))
                .isInstanceOf(AccessDeniedException.class)
                .hasMessageContaining("Client WebSocket messages are not allowed");
    }

    @Test
    void staffCannotSubscribeToKitchenTopic() {
        UsernamePasswordAuthenticationToken auth = new UsernamePasswordAuthenticationToken(
                "staff", null, java.util.List.of(new SimpleGrantedAuthority("ROLE_STAFF")));
        Message<byte[]> message = subscribeMessage("/topic/kitchen", auth);

        assertThatThrownBy(() -> config.webSocketAuthInterceptor()
                        .preSend(message, mock(org.springframework.messaging.MessageChannel.class)))
                .isInstanceOf(AccessDeniedException.class)
                .hasMessageContaining("Insufficient role");
    }

    @Test
    void chefCanSubscribeToKitchenOrdersAndInventory() {
        UsernamePasswordAuthenticationToken auth = new UsernamePasswordAuthenticationToken(
                "chef", null, java.util.List.of(new SimpleGrantedAuthority("ROLE_CHEF")));

        for (String topic : java.util.List.of("/topic/kitchen", "/topic/orders", "/topic/inventory")) {
            Message<byte[]> message = subscribeMessage(topic, auth);
            assertThatCode(() -> config.webSocketAuthInterceptor()
                            .preSend(message, mock(org.springframework.messaging.MessageChannel.class)))
                    .doesNotThrowAnyException();
        }
    }

    @Test
    void chefCannotSubscribeToUsersOrVouchersTopic() {
        UsernamePasswordAuthenticationToken auth = new UsernamePasswordAuthenticationToken(
                "chef", null, java.util.List.of(new SimpleGrantedAuthority("ROLE_CHEF")));

        for (String topic : java.util.List.of("/topic/users", "/topic/vouchers", "/topic/promotions")) {
            Message<byte[]> message = subscribeMessage(topic, auth);
            assertThatThrownBy(() -> config.webSocketAuthInterceptor()
                            .preSend(message, mock(org.springframework.messaging.MessageChannel.class)))
                    .isInstanceOf(AccessDeniedException.class)
                    .hasMessageContaining("Insufficient role");
        }
    }

    @Test
    void adminCanSubscribeToKitchenTopicWithRoleHierarchy() {
        org.springframework.security.access.hierarchicalroles.RoleHierarchy hierarchy =
                org.springframework.security.access.hierarchicalroles.RoleHierarchyImpl.fromHierarchy(
                        "ROLE_ADMIN > ROLE_MANAGER \n ROLE_MANAGER > ROLE_CHEF");
        WebSocketConfig hierarchicalConfig = new WebSocketConfig(
                jwtService,
                userDetailsService,
                new AppProperties(),
                tokenBlacklistService,
                userTokenVersionLookup,
                webSocketSessionRegistry,
                hierarchy);
        UsernamePasswordAuthenticationToken auth = new UsernamePasswordAuthenticationToken(
                "admin", null, java.util.List.of(new SimpleGrantedAuthority("ROLE_ADMIN")));
        Message<byte[]> message = subscribeMessage("/topic/kitchen", auth);

        assertThatCode(() -> hierarchicalConfig
                        .webSocketAuthInterceptor()
                        .preSend(message, mock(org.springframework.messaging.MessageChannel.class)))
                .doesNotThrowAnyException();
    }

    @Test
    void serviceRequestsTopicEnforcesStaffHierarchyAndBlocksChefAndAnonymous() {
        org.springframework.security.access.hierarchicalroles.RoleHierarchy hierarchy =
                org.springframework.security.access.hierarchicalroles.RoleHierarchyImpl.fromHierarchy(
                        "ROLE_ADMIN > ROLE_MANAGER \n"
                                + "ROLE_MANAGER > ROLE_CASHIER \n"
                                + "ROLE_MANAGER > ROLE_CHEF \n"
                                + "ROLE_CASHIER > ROLE_STAFF");
        WebSocketConfig hierarchicalConfig = new WebSocketConfig(
                jwtService,
                userDetailsService,
                new AppProperties(),
                tokenBlacklistService,
                userTokenVersionLookup,
                webSocketSessionRegistry,
                hierarchy);

        Message<byte[]> anonMsg = subscribeMessage("/topic/service-requests", null);
        assertThatThrownBy(() -> hierarchicalConfig
                        .webSocketAuthInterceptor()
                        .preSend(anonMsg, mock(org.springframework.messaging.MessageChannel.class)))
                .isInstanceOf(AccessDeniedException.class);

        UsernamePasswordAuthenticationToken chefAuth = new UsernamePasswordAuthenticationToken(
                "chef", null, java.util.List.of(new SimpleGrantedAuthority("ROLE_CHEF")));
        Message<byte[]> chefMsg = subscribeMessage("/topic/service-requests", chefAuth);
        assertThatThrownBy(() -> hierarchicalConfig
                        .webSocketAuthInterceptor()
                        .preSend(chefMsg, mock(org.springframework.messaging.MessageChannel.class)))
                .isInstanceOf(AccessDeniedException.class)
                .hasMessageContaining("Insufficient role");

        for (String role : java.util.List.of("ROLE_STAFF", "ROLE_CASHIER", "ROLE_MANAGER", "ROLE_ADMIN")) {
            UsernamePasswordAuthenticationToken auth = new UsernamePasswordAuthenticationToken(
                    role.toLowerCase(), null, java.util.List.of(new SimpleGrantedAuthority(role)));
            Message<byte[]> msg = subscribeMessage("/topic/service-requests", auth);
            assertThatCode(() -> hierarchicalConfig
                            .webSocketAuthInterceptor()
                            .preSend(msg, mock(org.springframework.messaging.MessageChannel.class)))
                    .doesNotThrowAnyException();
        }
    }

    @Test
    void unknownTopicIsDeniedByDefault() {
        Message<byte[]> message = subscribeMessage("/topic/internal-new-feature", null);

        assertThatThrownBy(() -> config.webSocketAuthInterceptor()
                        .preSend(message, mock(org.springframework.messaging.MessageChannel.class)))
                .isInstanceOf(AccessDeniedException.class)
                .hasMessageContaining("Subscription is not allowed");
    }

    @Test
    void connectWithBlacklistedTokenThrowsAccessDenied() {
        String token = "blacklisted-ws-token";
        StompHeaderAccessor accessor = StompHeaderAccessor.create(StompCommand.CONNECT);
        accessor.setMessageTypeIfNotSet(SimpMessageType.CONNECT);
        accessor.setNativeHeader("Authorization", "Bearer " + token);
        Message<byte[]> message = MessageBuilder.createMessage(new byte[0], accessor.getMessageHeaders());

        when(jwtService.isValid(token)).thenReturn(true);
        when(jwtService.extractTokenType(token)).thenReturn("access");
        when(tokenBlacklistService.isBlacklisted(token)).thenReturn(true);

        assertThatThrownBy(() -> config.webSocketAuthInterceptor()
                        .preSend(message, mock(org.springframework.messaging.MessageChannel.class)))
                .isInstanceOf(AccessDeniedException.class)
                .hasMessageContaining("revoked");
    }

    @Test
    void connectWithTokenIssuedBeforePasswordChangeThrowsAccessDenied() {
        String token = "stale-ws-token";
        StompHeaderAccessor accessor = StompHeaderAccessor.create(StompCommand.CONNECT);
        accessor.setMessageTypeIfNotSet(SimpMessageType.CONNECT);
        accessor.setNativeHeader("Authorization", "Bearer " + token);
        Message<byte[]> message = MessageBuilder.createMessage(new byte[0], accessor.getMessageHeaders());

        when(jwtService.isValid(token)).thenReturn(true);
        when(jwtService.extractTokenType(token)).thenReturn("access");
        when(tokenBlacklistService.isBlacklisted(token)).thenReturn(false);
        when(jwtService.extractSubject(token)).thenReturn("user@example.com");

        LocalDateTime changeTime = AppTime.now().truncatedTo(ChronoUnit.SECONDS);
        TestUserDetails user = mock(TestUserDetails.class);
        when(user.getUserId()).thenReturn(77L);
        when(user.isEnabled()).thenReturn(true);
        when(user.isAccountNonLocked()).thenReturn(true);
        when(user.isAccountNonExpired()).thenReturn(true);
        when(user.isCredentialsNonExpired()).thenReturn(true);
        when(user.getPasswordChangedAt()).thenReturn(changeTime);
        when(userDetailsService.loadUserByUsername("user@example.com")).thenReturn(user);
        when(userTokenVersionLookup.findTokenVersionByUserId(77L)).thenReturn(Optional.of(0L));

        Date issuedAt = new Date(
                changeTime.minusSeconds(10).atZone(AppTime.ZONE).toInstant().toEpochMilli());
        when(jwtService.extractIssuedAt(token)).thenReturn(issuedAt);

        assertThatThrownBy(() -> config.webSocketAuthInterceptor()
                        .preSend(message, mock(org.springframework.messaging.MessageChannel.class)))
                .isInstanceOf(AccessDeniedException.class)
                .hasMessageContaining("password change");
    }

    @Test
    void connectRejectsSameSecondStaleTokenVersionAndSubscribeRechecksDbVersion() {
        String token = "ws-tv-token";
        Map<String, Object> sessionAttrs = new HashMap<>();
        StompHeaderAccessor connectAccessor = StompHeaderAccessor.create(StompCommand.CONNECT);
        connectAccessor.setMessageTypeIfNotSet(SimpMessageType.CONNECT);
        connectAccessor.setSessionId("ws-session-1");
        connectAccessor.setSessionAttributes(sessionAttrs);
        connectAccessor.setNativeHeader("Authorization", "Bearer " + token);
        connectAccessor.setLeaveMutable(true);
        Message<byte[]> connectMessage = MessageBuilder.createMessage(new byte[0], connectAccessor.getMessageHeaders());

        when(jwtService.isValid(token)).thenReturn(true);
        when(jwtService.extractTokenType(token)).thenReturn("access");
        when(tokenBlacklistService.isBlacklisted(token)).thenReturn(false);
        when(jwtService.extractSubject(token)).thenReturn("staff@qros.vn");
        when(jwtService.extractTokenVersion(token)).thenReturn(1L);

        TestUserDetails user = mock(TestUserDetails.class);
        when(user.getUserId()).thenReturn(44L);
        when(user.isEnabled()).thenReturn(true);
        when(user.isAccountNonLocked()).thenReturn(true);
        when(user.isAccountNonExpired()).thenReturn(true);
        when(user.isCredentialsNonExpired()).thenReturn(true);
        when(user.getPasswordChangedAt()).thenReturn(null);
        when(user.getAuthorities()).thenAnswer(inv -> java.util.List.of(new SimpleGrantedAuthority("ROLE_STAFF")));
        when(userDetailsService.loadUserByUsername("staff@qros.vn")).thenReturn(user);
        when(userTokenVersionLookup.findTokenVersionByUserId(44L)).thenReturn(Optional.of(1L));

        assertThatCode(() -> config.webSocketAuthInterceptor()
                        .preSend(connectMessage, mock(org.springframework.messaging.MessageChannel.class)))
                .doesNotThrowAnyException();
        verify(webSocketSessionRegistry).bindUser("ws-session-1", "staff@qros.vn");

        // Now DB token_version is bumped to 2L while socket stays open: SUBSCRIBE must reject.
        when(userTokenVersionLookup.findTokenVersionByUserId(44L)).thenReturn(Optional.of(2L));
        StompHeaderAccessor subscribeAccessor = StompHeaderAccessor.create(StompCommand.SUBSCRIBE);
        subscribeAccessor.setMessageTypeIfNotSet(SimpMessageType.SUBSCRIBE);
        subscribeAccessor.setDestination("/topic/orders");
        subscribeAccessor.setSessionAttributes(sessionAttrs);
        subscribeAccessor.setUser(new UsernamePasswordAuthenticationToken(
                user, null, java.util.List.of(new SimpleGrantedAuthority("ROLE_STAFF"))));
        Message<byte[]> subscribeMessage =
                MessageBuilder.createMessage(new byte[0], subscribeAccessor.getMessageHeaders());

        assertThatThrownBy(() -> config.webSocketAuthInterceptor()
                        .preSend(subscribeMessage, mock(org.springframework.messaging.MessageChannel.class)))
                .isInstanceOf(AccessDeniedException.class)
                .hasMessageContaining("revoked");
        verify(userTokenVersionLookup, org.mockito.Mockito.atLeast(2)).findTokenVersionByUserId(any());
    }

    @Test
    void connectWithInactiveUserThrowsAccessDenied() {
        String token = "inactive-ws-token";
        StompHeaderAccessor accessor = StompHeaderAccessor.create(StompCommand.CONNECT);
        accessor.setMessageTypeIfNotSet(SimpMessageType.CONNECT);
        accessor.setNativeHeader("Authorization", "Bearer " + token);
        Message<byte[]> message = MessageBuilder.createMessage(new byte[0], accessor.getMessageHeaders());

        when(jwtService.isValid(token)).thenReturn(true);
        when(jwtService.extractTokenType(token)).thenReturn("access");
        when(tokenBlacklistService.isBlacklisted(token)).thenReturn(false);
        when(jwtService.extractSubject(token)).thenReturn("inactive@example.com");

        TestUserDetails user = mock(TestUserDetails.class);
        when(user.isEnabled()).thenReturn(false);
        when(userDetailsService.loadUserByUsername("inactive@example.com")).thenReturn(user);

        assertThatThrownBy(() -> config.webSocketAuthInterceptor()
                        .preSend(message, mock(org.springframework.messaging.MessageChannel.class)))
                .isInstanceOf(AccessDeniedException.class)
                .hasMessageContaining("not active");
    }

    private interface TestUserDetails
            extends org.springframework.security.core.userdetails.UserDetails,
                    com.qros.shared.security.PasswordVersionedUserDetails {}

    private Message<byte[]> subscribeMessage(String destination, UsernamePasswordAuthenticationToken auth) {
        StompHeaderAccessor accessor = StompHeaderAccessor.create(StompCommand.SUBSCRIBE);
        accessor.setMessageTypeIfNotSet(SimpMessageType.SUBSCRIBE);
        accessor.setDestination(destination);
        if (auth != null) {
            accessor.setUser(auth);
        }
        return MessageBuilder.createMessage(new byte[0], accessor.getMessageHeaders());
    }
}

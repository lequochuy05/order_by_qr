package com.qros.shared.security;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.qros.modules.user.model.User;
import com.qros.modules.user.model.enums.UserRole;
import com.qros.modules.user.model.enums.UserStatus;
import jakarta.servlet.FilterChain;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.PrintWriter;
import java.io.StringWriter;
import java.util.Optional;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetailsService;
import tools.jackson.databind.ObjectMapper;
import tools.jackson.databind.json.JsonMapper;

class JwtAuthFilterTest {

    private JwtService jwtService;
    private UserDetailsService userDetailsService;
    private TokenBlacklistService tokenBlacklistService;
    private UserTokenVersionLookup userTokenVersionLookup;
    private ObjectMapper objectMapper;
    private JwtAuthFilter jwtAuthFilter;

    @BeforeEach
    void setUp() {
        SecurityContextHolder.clearContext();
        jwtService = mock(JwtService.class);
        userDetailsService = mock(UserDetailsService.class);
        tokenBlacklistService = mock(TokenBlacklistService.class);
        userTokenVersionLookup = mock(UserTokenVersionLookup.class);
        when(userTokenVersionLookup.findTokenVersionByUserId(any())).thenReturn(Optional.of(0L));
        objectMapper = new JsonMapper();

        jwtAuthFilter = new JwtAuthFilter(
                jwtService, userDetailsService, tokenBlacklistService, userTokenVersionLookup, objectMapper);
    }

    @AfterEach
    void tearDown() {
        SecurityContextHolder.clearContext();
    }

    @Test
    void doFilterInternalWhenNoAuthHeaderPassesThrough() throws Exception {
        HttpServletRequest request = mock(HttpServletRequest.class);
        HttpServletResponse response = mock(HttpServletResponse.class);
        FilterChain chain = mock(FilterChain.class);

        when(request.getHeader("Authorization")).thenReturn(null);

        jwtAuthFilter.doFilter(request, response, chain);

        verify(chain).doFilter(request, response);
        assertThat(SecurityContextHolder.getContext().getAuthentication()).isNull();
    }

    @Test
    void doFilterInternalWhenUserDoesNotNeedPasswordChangeAllowsAccess() throws Exception {
        HttpServletRequest request = mock(HttpServletRequest.class);
        HttpServletResponse response = mock(HttpServletResponse.class);
        FilterChain chain = mock(FilterChain.class);

        when(request.getHeader("Authorization")).thenReturn("Bearer valid-token");
        when(jwtService.isValid("valid-token")).thenReturn(true);
        when(jwtService.extractTokenType("valid-token")).thenReturn("access");
        when(tokenBlacklistService.isBlacklisted("valid-token")).thenReturn(false);
        when(jwtService.extractSubject("valid-token")).thenReturn("staff@qros.vn");

        User user = new User();
        user.setId(2L);
        user.setEmail("staff@qros.vn");
        user.setRole(UserRole.STAFF);
        user.setStatus(UserStatus.ACTIVE);
        user.setMustChangePassword(false);
        when(userDetailsService.loadUserByUsername("staff@qros.vn")).thenReturn(user);

        when(request.getRequestURI()).thenReturn("/api/v1/orders");
        when(request.getMethod()).thenReturn("GET");

        jwtAuthFilter.doFilter(request, response, chain);

        verify(chain).doFilter(request, response);
        assertThat(SecurityContextHolder.getContext().getAuthentication()).isNotNull();
    }

    @Test
    void doFilterInternalWhenMustChangePasswordBlocksBusinessEndpoint() throws Exception {
        HttpServletRequest request = mock(HttpServletRequest.class);
        HttpServletResponse response = mock(HttpServletResponse.class);
        FilterChain chain = mock(FilterChain.class);
        StringWriter responseBody = new StringWriter();
        when(response.getWriter()).thenReturn(new PrintWriter(responseBody));

        when(request.getHeader("Authorization")).thenReturn("Bearer valid-token");
        when(jwtService.isValid("valid-token")).thenReturn(true);
        when(jwtService.extractTokenType("valid-token")).thenReturn("access");
        when(tokenBlacklistService.isBlacklisted("valid-token")).thenReturn(false);
        when(jwtService.extractSubject("valid-token")).thenReturn("staff@qros.vn");

        User user = new User();
        user.setId(2L);
        user.setEmail("staff@qros.vn");
        user.setRole(UserRole.STAFF);
        user.setStatus(UserStatus.ACTIVE);
        user.setMustChangePassword(true);
        when(userDetailsService.loadUserByUsername("staff@qros.vn")).thenReturn(user);

        when(request.getRequestURI()).thenReturn("/api/v1/orders");
        when(request.getMethod()).thenReturn("GET");

        jwtAuthFilter.doFilter(request, response, chain);

        verify(chain, never()).doFilter(any(), any());
        verify(response).setStatus(403);
        assertThat(responseBody.toString()).contains("PASSWORD_CHANGE_REQUIRED");
    }

    @Test
    void doFilterInternalWhenMustChangePasswordAllowsPasswordUpdateEndpoint() throws Exception {
        HttpServletRequest request = mock(HttpServletRequest.class);
        HttpServletResponse response = mock(HttpServletResponse.class);
        FilterChain chain = mock(FilterChain.class);

        when(request.getHeader("Authorization")).thenReturn("Bearer valid-token");
        when(jwtService.isValid("valid-token")).thenReturn(true);
        when(jwtService.extractTokenType("valid-token")).thenReturn("access");
        when(tokenBlacklistService.isBlacklisted("valid-token")).thenReturn(false);
        when(jwtService.extractSubject("valid-token")).thenReturn("staff@qros.vn");

        User user = new User();
        user.setId(2L);
        user.setEmail("staff@qros.vn");
        user.setRole(UserRole.STAFF);
        user.setStatus(UserStatus.ACTIVE);
        user.setMustChangePassword(true);
        when(userDetailsService.loadUserByUsername("staff@qros.vn")).thenReturn(user);

        when(request.getRequestURI()).thenReturn("/api/v1/users/me/password");
        when(request.getMethod()).thenReturn("PATCH");

        jwtAuthFilter.doFilter(request, response, chain);

        verify(chain).doFilter(request, response);
        assertThat(SecurityContextHolder.getContext().getAuthentication()).isNotNull();
    }

    @Test
    void doFilterInternalWhenMustChangePasswordAllowsProfileGetEndpoint() throws Exception {
        HttpServletRequest request = mock(HttpServletRequest.class);
        HttpServletResponse response = mock(HttpServletResponse.class);
        FilterChain chain = mock(FilterChain.class);

        when(request.getHeader("Authorization")).thenReturn("Bearer valid-token");
        when(jwtService.isValid("valid-token")).thenReturn(true);
        when(jwtService.extractTokenType("valid-token")).thenReturn("access");
        when(tokenBlacklistService.isBlacklisted("valid-token")).thenReturn(false);
        when(jwtService.extractSubject("valid-token")).thenReturn("staff@qros.vn");

        User user = new User();
        user.setId(2L);
        user.setEmail("staff@qros.vn");
        user.setRole(UserRole.STAFF);
        user.setStatus(UserStatus.ACTIVE);
        user.setMustChangePassword(true);
        when(userDetailsService.loadUserByUsername("staff@qros.vn")).thenReturn(user);

        when(request.getRequestURI()).thenReturn("/api/v1/users/me");
        when(request.getMethod()).thenReturn("GET");

        jwtAuthFilter.doFilter(request, response, chain);

        verify(chain).doFilter(request, response);
        assertThat(SecurityContextHolder.getContext().getAuthentication()).isNotNull();
    }

    @Test
    void doFilterInternalWhenMustChangePasswordBlocksProfilePatchEndpoint() throws Exception {
        HttpServletRequest request = mock(HttpServletRequest.class);
        HttpServletResponse response = mock(HttpServletResponse.class);
        FilterChain chain = mock(FilterChain.class);
        StringWriter responseBody = new StringWriter();
        when(response.getWriter()).thenReturn(new PrintWriter(responseBody));

        when(request.getHeader("Authorization")).thenReturn("Bearer valid-token");
        when(jwtService.isValid("valid-token")).thenReturn(true);
        when(jwtService.extractTokenType("valid-token")).thenReturn("access");
        when(tokenBlacklistService.isBlacklisted("valid-token")).thenReturn(false);
        when(jwtService.extractSubject("valid-token")).thenReturn("staff@qros.vn");

        User user = new User();
        user.setId(2L);
        user.setEmail("staff@qros.vn");
        user.setRole(UserRole.STAFF);
        user.setStatus(UserStatus.ACTIVE);
        user.setMustChangePassword(true);
        when(userDetailsService.loadUserByUsername("staff@qros.vn")).thenReturn(user);

        when(request.getRequestURI()).thenReturn("/api/v1/users/me");
        when(request.getMethod()).thenReturn("PATCH");

        jwtAuthFilter.doFilter(request, response, chain);

        verify(chain, never()).doFilter(any(), any());
        verify(response).setStatus(403);
        assertThat(responseBody.toString()).contains("PASSWORD_CHANGE_REQUIRED");
    }

    @Test
    void doFilterInternalRejectsStaleTokenUsingDirectDbVersionEvenIfUserDetailsCacheIsStale() throws Exception {
        HttpServletRequest request = mock(HttpServletRequest.class);
        HttpServletResponse response = mock(HttpServletResponse.class);
        FilterChain chain = mock(FilterChain.class);

        when(request.getHeader("Authorization")).thenReturn("Bearer stale-tv-token");
        when(jwtService.isValid("stale-tv-token")).thenReturn(true);
        when(jwtService.extractTokenType("stale-tv-token")).thenReturn("access");
        when(tokenBlacklistService.isBlacklisted("stale-tv-token")).thenReturn(false);
        when(jwtService.extractSubject("stale-tv-token")).thenReturn("staff@qros.vn");
        when(jwtService.extractTokenVersion("stale-tv-token")).thenReturn(0L);

        CachedUserPrincipal staleCachedPrincipal =
                new CachedUserPrincipal(2L, "staff@qros.vn", "STAFF", true, true, null, false);
        when(userDetailsService.loadUserByUsername("staff@qros.vn")).thenReturn(staleCachedPrincipal);
        when(userTokenVersionLookup.findTokenVersionByUserId(2L)).thenReturn(Optional.of(1L));
        when(request.getRequestURI()).thenReturn("/api/v1/orders");
        when(request.getMethod()).thenReturn("GET");

        jwtAuthFilter.doFilter(request, response, chain);

        verify(userTokenVersionLookup).findTokenVersionByUserId(2L);
        verify(chain).doFilter(request, response);
        assertThat(SecurityContextHolder.getContext().getAuthentication()).isNull();
    }

    @Test
    void doFilterInternalRejectsTokenWhenDirectDbVersionLookupIsEmpty() throws Exception {
        HttpServletRequest request = mock(HttpServletRequest.class);
        HttpServletResponse response = mock(HttpServletResponse.class);
        FilterChain chain = mock(FilterChain.class);

        when(request.getHeader("Authorization")).thenReturn("Bearer orphan-token");
        when(jwtService.isValid("orphan-token")).thenReturn(true);
        when(jwtService.extractTokenType("orphan-token")).thenReturn("access");
        when(tokenBlacklistService.isBlacklisted("orphan-token")).thenReturn(false);
        when(jwtService.extractSubject("orphan-token")).thenReturn("deleted@qros.vn");
        when(jwtService.extractTokenVersion("orphan-token")).thenReturn(0L);

        CachedUserPrincipal principal =
                new CachedUserPrincipal(99L, "deleted@qros.vn", "STAFF", true, true, null, false);
        when(userDetailsService.loadUserByUsername("deleted@qros.vn")).thenReturn(principal);
        when(userTokenVersionLookup.findTokenVersionByUserId(99L)).thenReturn(Optional.empty());
        when(request.getRequestURI()).thenReturn("/api/v1/orders");
        when(request.getMethod()).thenReturn("GET");

        jwtAuthFilter.doFilter(request, response, chain);

        verify(chain).doFilter(request, response);
        assertThat(SecurityContextHolder.getContext().getAuthentication()).isNull();
    }

    @Test
    void doFilterInternalUsesFailClosedBlacklistCheckForSensitivePostRoutes() throws Exception {
        for (String path : new String[] {
            "/api/v1/orders",
            "/api/v1/subscription/checkout",
            "/api/v1/inventory/items/batch-stock-in",
            "/api/v1/auth/sessions/revoke-others"
        }) {
            SecurityContextHolder.clearContext();
            HttpServletRequest request = mock(HttpServletRequest.class);
            HttpServletResponse response = mock(HttpServletResponse.class);
            FilterChain chain = mock(FilterChain.class);

            when(request.getHeader("Authorization")).thenReturn("Bearer sensitive-token");
            when(request.getMethod()).thenReturn("POST");
            when(request.getRequestURI()).thenReturn(path);
            when(request.getServletPath()).thenReturn(path);
            when(jwtService.isValid("sensitive-token")).thenReturn(true);
            when(jwtService.extractTokenType("sensitive-token")).thenReturn("access");
            when(tokenBlacklistService.isBlacklisted("sensitive-token", true)).thenReturn(true);

            jwtAuthFilter.doFilter(request, response, chain);

            verify(tokenBlacklistService, org.mockito.Mockito.atLeastOnce()).isBlacklisted("sensitive-token", true);
            verify(chain).doFilter(request, response);
            assertThat(SecurityContextHolder.getContext().getAuthentication()).isNull();
        }
    }
}

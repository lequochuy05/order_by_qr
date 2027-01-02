package com.qros.shared.security;

import com.qros.shared.constants.ApiRoutes;
import com.qros.shared.exception.ErrorCode;
import com.qros.shared.response.ApiResponse;
import com.qros.shared.response.ErrorResponse;
import jakarta.servlet.*;
import jakarta.servlet.http.*;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.Map;
import java.util.Optional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.lang.NonNull;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.*;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;
import tools.jackson.databind.ObjectMapper;
import tools.jackson.databind.json.JsonMapper;

/**
 * JwtAuthFilter - Security filter that intercepts each HTTP request to validate
 * JWT tokens.
 * Extracts the token from the 'Authorization' header and establishes security
 * context.
 */
@Component
public class JwtAuthFilter extends OncePerRequestFilter {
    private final JwtService jwtService;
    private final UserDetailsService userDetailsService;
    private final TokenBlacklistService tokenBlacklistService;
    private final UserTokenVersionLookup userTokenVersionLookup;
    private final ObjectMapper objectMapper;

    public JwtAuthFilter(
            JwtService jwtService,
            UserDetailsService userDetailsService,
            TokenBlacklistService tokenBlacklistService,
            UserTokenVersionLookup userTokenVersionLookup) {
        this(
                jwtService,
                userDetailsService,
                tokenBlacklistService,
                userTokenVersionLookup,
                JsonMapper.builder().build());
    }

    @Autowired
    public JwtAuthFilter(
            JwtService jwtService,
            UserDetailsService userDetailsService,
            TokenBlacklistService tokenBlacklistService,
            UserTokenVersionLookup userTokenVersionLookup,
            ObjectMapper objectMapper) {
        this.jwtService = jwtService;
        this.userDetailsService = userDetailsService;
        this.tokenBlacklistService = tokenBlacklistService;
        this.userTokenVersionLookup = userTokenVersionLookup;
        this.objectMapper =
                objectMapper != null ? objectMapper : JsonMapper.builder().build();
    }

    /**
     * Performs the filtering logic: validates the Bearer token and sets
     * authentication in SecurityContext.
     *
     * @param request  The incoming HTTP request
     * @param response The outgoing HTTP response
     * @param chain    The filter chain
     * @throws ServletException if a servlet error occurs
     * @throws IOException      if an I/O error occurs
     */
    @Override
    protected void doFilterInternal(
            @NonNull HttpServletRequest request, @NonNull HttpServletResponse response, @NonNull FilterChain chain)
            throws ServletException, IOException {

        final String authHeader = request.getHeader("Authorization");
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            chain.doFilter(request, response);
            return;
        }

        final String token = authHeader.substring(7);
        if (SecurityContextHolder.getContext().getAuthentication() == null
                && jwtService.isValid(token)
                && "access".equals(jwtService.extractTokenType(token))) {

            boolean blacklisted = isSensitiveBlacklistRequest(request)
                    ? tokenBlacklistService.isBlacklisted(token, true)
                    : tokenBlacklistService.isBlacklisted(token);
            if (blacklisted) {
                SecurityContextHolder.clearContext();
                chain.doFilter(request, response);
                return;
            }

            try {
                String email = jwtService.extractSubject(token);
                UserDetails userDetails = userDetailsService.loadUserByUsername(email);
                Long userId = resolveUserId(token, userDetails);
                Optional<Long> currentTokenVersion =
                        userId != null ? userTokenVersionLookup.findTokenVersionByUserId(userId) : Optional.empty();
                if (isUsableAccount(userDetails)
                        && currentTokenVersion.isPresent()
                        && isFreshForPasswordVersion(token, userDetails, currentTokenVersion.get())) {
                    var auth = new UsernamePasswordAuthenticationToken(userDetails, null, userDetails.getAuthorities());
                    auth.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
                    SecurityContextHolder.getContext().setAuthentication(auth);

                    if (isPasswordChangeRequired(userDetails, request)) {
                        writePasswordChangeRequiredResponse(response);
                        return;
                    }
                } else {
                    SecurityContextHolder.clearContext();
                }
            } catch (UsernameNotFoundException ex) {
                SecurityContextHolder.clearContext();
            }
        }
        chain.doFilter(request, response);
    }

    private boolean isPasswordChangeRequired(UserDetails userDetails, HttpServletRequest request) {
        if (!(userDetails instanceof PasswordVersionedUserDetails pwdUser) || !pwdUser.isMustChangePassword()) {
            return false;
        }

        if (HttpMethod.OPTIONS.matches(request.getMethod())) {
            return false;
        }

        String path = request.getRequestURI();
        if (path != null && path.endsWith("/") && path.length() > 1) {
            path = path.substring(0, path.length() - 1);
        }
        String servletPath = request.getServletPath();
        if (servletPath != null && servletPath.endsWith("/") && servletPath.length() > 1) {
            servletPath = servletPath.substring(0, servletPath.length() - 1);
        }

        String method = request.getMethod();
        boolean isPublicOrAuthRoute = isPathPrefix(path, servletPath, ApiRoutes.PUBLIC)
                || isPathPrefix(path, servletPath, ApiRoutes.AUTH)
                || isPathPrefix(path, servletPath, ApiRoutes.RECOMMENDATIONS)
                || isPathPrefix(path, servletPath, "/actuator/health")
                || (HttpMethod.GET.matches(method)
                        && ((ApiRoutes.VOUCHERS + "/validate").equals(path)
                                || (ApiRoutes.VOUCHERS + "/validate").equals(servletPath)));
        boolean isMeProfile = HttpMethod.GET.matches(method)
                && ((ApiRoutes.USERS + "/me").equals(path) || (ApiRoutes.USERS + "/me").equals(servletPath));
        boolean isChangePassword = HttpMethod.PATCH.matches(method)
                && ((ApiRoutes.USERS + "/me/password").equals(path)
                        || (ApiRoutes.USERS + "/me/password").equals(servletPath));
        boolean isLogout = HttpMethod.POST.matches(method)
                && ((ApiRoutes.AUTH + "/logout").equals(path) || (ApiRoutes.AUTH + "/logout").equals(servletPath));

        return !(isPublicOrAuthRoute || isMeProfile || isChangePassword || isLogout);
    }

    private boolean isPathPrefix(String path, String servletPath, String prefix) {
        return matchesPrefix(path, prefix) || matchesPrefix(servletPath, prefix);
    }

    private boolean matchesPrefix(String candidate, String prefix) {
        return candidate != null && (candidate.equals(prefix) || candidate.startsWith(prefix + "/"));
    }

    private void writePasswordChangeRequiredResponse(HttpServletResponse response) throws IOException {
        int status = HttpStatus.FORBIDDEN.value();
        ErrorResponse error = ErrorResponse.builder()
                .code(ErrorCode.PASSWORD_CHANGE_REQUIRED.name())
                .message(ErrorCode.PASSWORD_CHANGE_REQUIRED.getDefaultMessage())
                .details(Map.of())
                .build();
        response.setStatus(status);
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        response.setCharacterEncoding(StandardCharsets.UTF_8.name());
        objectMapper.writeValue(
                response.getWriter(),
                ApiResponse.error(status, ErrorCode.PASSWORD_CHANGE_REQUIRED.getDefaultMessage(), error));
    }

    private boolean isSensitiveBlacklistRequest(HttpServletRequest request) {
        String method = request.getMethod();
        if (HttpMethod.DELETE.matches(method) || HttpMethod.PUT.matches(method) || HttpMethod.PATCH.matches(method)) {
            return true;
        }
        String path = request.getRequestURI();
        String servletPath = request.getServletPath();
        return isPathPrefix(path, servletPath, ApiRoutes.SECURITY)
                || isPathPrefix(path, servletPath, ApiRoutes.AUTH + "/2fa")
                || isPathPrefix(path, servletPath, ApiRoutes.AUTH + "/sessions")
                || isPathPrefix(path, servletPath, ApiRoutes.PAYMENTS)
                || isPathPrefix(path, servletPath, ApiRoutes.SUBSCRIPTION)
                || isPathPrefix(path, servletPath, ApiRoutes.ORDERS)
                || isPathPrefix(path, servletPath, ApiRoutes.INVENTORY)
                || isPathPrefix(path, servletPath, ApiRoutes.SETTINGS)
                || isPathPrefix(path, servletPath, ApiRoutes.USERS);
    }

    private boolean isUsableAccount(UserDetails userDetails) {
        return UserAccountValidator.isUsableAccount(userDetails);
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
}

package com.qros.modules.auth.service;

import com.qros.modules.auth.dto.internal.AuthenticatedUser;
import com.qros.modules.auth.dto.internal.LoginResult;
import com.qros.modules.auth.dto.request.LoginRequest;
import com.qros.modules.auth.dto.response.LoginResponse;
import com.qros.modules.user.model.User;
import com.qros.modules.user.model.enums.UserRole;
import com.qros.modules.user.model.enums.UserStatus;
import com.qros.modules.user.service.UserLookupService;
import com.qros.shared.exception.BusinessException;
import com.qros.shared.exception.ErrorCode;
import com.qros.shared.security.JwtService;
import com.qros.shared.transaction.TransactionExecutor;
import java.util.Map;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.lang.NonNull;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    private static final Logger log = LoggerFactory.getLogger(AuthService.class);
    private static final String DEFAULT_DUMMY_BCRYPT_HASH =
            "$2a$10$dXJ3SW6G7P50lGmMkkmwe.20cQQubK3.HZWzG3YB1tlRy.fqvM/BG";

    private final UserLookupService userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AccountLockoutService accountLockoutService;
    private final Admin2faService admin2faService;
    private final TransactionExecutor transactionExecutor;
    private final String dummyPasswordHash;

    public AuthService(
            UserLookupService userRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            AccountLockoutService accountLockoutService) {
        this(userRepository, passwordEncoder, jwtService, accountLockoutService, null, TransactionExecutor.direct());
    }

    public AuthService(
            UserLookupService userRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            AccountLockoutService accountLockoutService,
            Admin2faService admin2faService) {
        this(
                userRepository,
                passwordEncoder,
                jwtService,
                accountLockoutService,
                admin2faService,
                TransactionExecutor.direct());
    }

    @Autowired
    public AuthService(
            UserLookupService userRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            AccountLockoutService accountLockoutService,
            Admin2faService admin2faService,
            TransactionExecutor transactionExecutor) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.accountLockoutService = accountLockoutService;
        this.admin2faService = admin2faService;
        this.transactionExecutor = transactionExecutor != null ? transactionExecutor : TransactionExecutor.direct();
        String generatedHash = null;
        try {
            generatedHash = passwordEncoder.encode("qros-dummy-timing-defense-password");
        } catch (Exception ignored) {
            // fallback for mocked encoders in tests
        }
        this.dummyPasswordHash =
                (generatedHash != null && !generatedHash.isBlank()) ? generatedHash : DEFAULT_DUMMY_BCRYPT_HASH;
    }

    /**
     * Authenticates a user with the provided login credentials.
     * Defends against timing-based user enumeration attacks by ensuring
     * password hashing (BCrypt) runs for both existing and non-existing accounts.
     * Enforces account lockout after consecutive failed password attempts.
     * For ADMIN users, initiates Two-Factor Authentication (Email OTP) before issuing session tokens.
     *
     * @param req The login request containing email and password
     * @return The result of the login attempt, including user info and access token (or 2FA ticket)
     */
    public LoginResult login(@NonNull LoginRequest req) {
        return login(req, null);
    }

    public LoginResult login(@NonNull LoginRequest req, String clientIp) {
        String email = req.email().trim().toLowerCase(java.util.Locale.ROOT);

        try {
            if (clientIp == null || clientIp.isBlank()) {
                accountLockoutService.checkLocked(email);
            } else {
                accountLockoutService.checkLocked(email, clientIp);
            }
        } catch (BusinessException ex) {
            log.warn("Login denied because the account is locked email={}", maskEmail(email));
            throw ex;
        }

        User user = transactionExecutor.readOnly(
                () -> userRepository.findByEmailIgnoreCase(email).orElse(null));

        boolean passwordMatches;
        try {
            if (user != null) {
                passwordMatches = passwordEncoder.matches(req.password(), user.getPassword());
            } else {
                passwordEncoder.matches(req.password(), dummyPasswordHash);
                passwordMatches = false;
            }
        } catch (IllegalArgumentException ex) {
            log.warn("Login failed: password rejected by encoder email={}", maskEmail(email));
            passwordMatches = false;
        }

        if (user == null || !passwordMatches) {
            log.warn("Login failed: invalid credentials email={}", maskEmail(email));
            if (clientIp == null || clientIp.isBlank()) {
                accountLockoutService.recordFailedAttempt(email);
            } else {
                accountLockoutService.recordFailedAttempt(email, clientIp);
            }
            throw new BusinessException(ErrorCode.INVALID_CREDENTIALS);
        }

        if (user.getStatus() != UserStatus.ACTIVE) {
            log.warn("Login denied for inactive account userId={}", user.getId());
            throw new BusinessException(ErrorCode.ACCOUNT_INACTIVE);
        }

        // For ADMIN accounts, enforce 2FA (TOTP when enrolled, otherwise Email OTP).
        if (user.getRole() == UserRole.ADMIN && admin2faService != null) {
            String preAuthToken = admin2faService.initiate2fa(user);
            String method = admin2faService.resolvePreferredMethod(user);
            LoginResponse response = LoginResponse.require2fa(
                    maskEmail(user.getEmail()),
                    preAuthToken,
                    method != null ? method : Admin2faService.METHOD_EMAIL_OTP);
            log.info("Admin login requires 2FA userId={} method={}", user.getId(), response.twoFactorMethod());
            return new LoginResult(response, null);
        }

        if (clientIp == null || clientIp.isBlank()) {
            accountLockoutService.recordSuccessfulLogin(email);
        } else {
            accountLockoutService.recordSuccessfulLogin(email, clientIp);
        }

        String accessToken = createAccessToken(user);
        LoginResponse response = LoginResponse.of(user, accessToken);
        AuthenticatedUser authUser = AuthenticatedUser.from(user);

        log.info("Login succeeded userId={} role={}", user.getId(), user.getRole());
        return new LoginResult(response, authUser);
    }

    /**
     * Completes login after successful 2FA verification for ADMIN account.
     */
    public LoginResult complete2faLogin(@NonNull String email) {
        return complete2faLogin(email, null);
    }

    public LoginResult complete2faLogin(@NonNull String email, String clientIp) {
        User user = transactionExecutor.readOnly(() -> userRepository
                .findByEmailIgnoreCase(email)
                .orElseThrow(() -> new BusinessException(ErrorCode.USER_NOT_FOUND)));

        if (user.getStatus() != UserStatus.ACTIVE) {
            throw new BusinessException(ErrorCode.ACCOUNT_INACTIVE);
        }

        if (clientIp == null || clientIp.isBlank()) {
            accountLockoutService.recordSuccessfulLogin(email);
        } else {
            accountLockoutService.recordSuccessfulLogin(email, clientIp);
        }

        String accessToken = createAccessToken(user);
        LoginResponse response = LoginResponse.of(user, accessToken);
        AuthenticatedUser authUser = AuthenticatedUser.from(user);

        log.info("Admin login completed after 2FA userId={}", user.getId());
        return new LoginResult(response, authUser);
    }

    /**
     * Creates a JWT access token for the authenticated user.
     *
     * @param user The authenticated user
     * @return The generated access token
     */
    public String createAccessToken(User user) {
        return jwtService.generateAccessToken(
                user.getEmail(),
                Map.of(
                        "uid", user.getId(),
                        "role", user.getRole().name(),
                        "jti", UUID.randomUUID().toString(),
                        "tv", user.getTokenVersion()));
    }

    private String maskEmail(String email) {
        if (email == null || !email.contains("@")) return email;
        int atIndex = email.indexOf('@');
        String name = email.substring(0, atIndex);
        String domain = email.substring(atIndex);
        if (name.length() <= 2) {
            return name.charAt(0) + "***" + domain;
        }
        return name.charAt(0) + "***" + name.charAt(name.length() - 1) + domain;
    }
}

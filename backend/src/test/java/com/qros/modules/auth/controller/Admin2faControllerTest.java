package com.qros.modules.auth.controller;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.inOrder;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.qros.modules.auth.dto.request.TotpConfirmRequest;
import com.qros.modules.auth.dto.request.TotpDisableRequest;
import com.qros.modules.auth.dto.request.TotpSetupRequest;
import com.qros.modules.auth.dto.response.TotpConfirmResponse;
import com.qros.modules.auth.dto.response.TotpSetupResponse;
import com.qros.modules.auth.service.AdminTotpService;
import com.qros.modules.auth.service.AuthRateLimitService;
import com.qros.shared.event.DomainEvents.SecurityAuditEvent;
import com.qros.shared.exception.BusinessException;
import com.qros.shared.exception.ErrorCode;
import com.qros.shared.ratelimit.ClientAddressResolver;
import jakarta.servlet.http.HttpServletRequest;
import java.time.LocalDateTime;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.mockito.InOrder;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;

class Admin2faControllerTest {

    private AdminTotpService adminTotpService;
    private AuthRateLimitService authRateLimitService;
    private ClientAddressResolver clientAddressResolver;
    private ApplicationEventPublisher eventPublisher;
    private HttpServletRequest httpRequest;
    private Authentication authentication;
    private Admin2faController controller;

    @BeforeEach
    void setUp() {
        adminTotpService = mock(AdminTotpService.class);
        authRateLimitService = mock(AuthRateLimitService.class);
        clientAddressResolver = mock(ClientAddressResolver.class);
        eventPublisher = mock(ApplicationEventPublisher.class);
        httpRequest = mock(HttpServletRequest.class);
        authentication = new UsernamePasswordAuthenticationToken("admin@qros.test", "n/a");
        when(clientAddressResolver.resolve(httpRequest)).thenReturn("203.0.113.55");
        controller =
                new Admin2faController(adminTotpService, authRateLimitService, clientAddressResolver, eventPublisher);
    }

    @Test
    void setupConfirmAndDisableEnforceRateLimitBeforeCallingService() {
        when(adminTotpService.setup("admin@qros.test", "CurrentPass123!"))
                .thenReturn(new TotpSetupResponse("SECRET", "otpauth://totp/QROS"));
        when(adminTotpService.confirm("admin@qros.test", "123456"))
                .thenReturn(new TotpConfirmResponse(true, LocalDateTime.now(), List.of("AAAA-BBBB")));

        controller.setupTotp(new TotpSetupRequest("CurrentPass123!"), authentication, httpRequest);
        controller.confirmTotp(new TotpConfirmRequest("123456"), authentication, httpRequest);
        controller.disableTotp(new TotpDisableRequest("CurrentPass123!", "654321"), authentication, httpRequest);

        InOrder setupOrder = inOrder(authRateLimitService, adminTotpService);
        setupOrder.verify(authRateLimitService).checkTwoFactorManagement("203.0.113.55", "admin@qros.test");
        setupOrder.verify(adminTotpService).setup("admin@qros.test", "CurrentPass123!");

        InOrder confirmOrder = inOrder(authRateLimitService, adminTotpService);
        confirmOrder.verify(authRateLimitService).checkTwoFactorManagement("203.0.113.55", "admin@qros.test");
        confirmOrder.verify(adminTotpService).confirm("admin@qros.test", "123456");

        InOrder disableOrder = inOrder(authRateLimitService, adminTotpService);
        disableOrder.verify(authRateLimitService).checkTwoFactorManagement("203.0.113.55", "admin@qros.test");
        disableOrder.verify(adminTotpService).disable("admin@qros.test", "CurrentPass123!", "654321");
    }

    @Test
    void rateLimitedManagementCallsNeverInvokeTotpService() {
        doThrow(new BusinessException(ErrorCode.RATE_LIMIT_EXCEEDED))
                .when(authRateLimitService)
                .checkTwoFactorManagement("203.0.113.55", "admin@qros.test");

        assertThatThrownBy(() -> controller.setupTotp(new TotpSetupRequest("pw"), authentication, httpRequest))
                .isInstanceOfSatisfying(
                        BusinessException.class,
                        ex -> assertThat(ex.getErrorCode()).isEqualTo(ErrorCode.RATE_LIMIT_EXCEEDED));
        assertThatThrownBy(() -> controller.confirmTotp(new TotpConfirmRequest("123456"), authentication, httpRequest))
                .isInstanceOfSatisfying(
                        BusinessException.class,
                        ex -> assertThat(ex.getErrorCode()).isEqualTo(ErrorCode.RATE_LIMIT_EXCEEDED));
        assertThatThrownBy(() ->
                        controller.disableTotp(new TotpDisableRequest("pw", "123456"), authentication, httpRequest))
                .isInstanceOfSatisfying(
                        BusinessException.class,
                        ex -> assertThat(ex.getErrorCode()).isEqualTo(ErrorCode.RATE_LIMIT_EXCEEDED));

        verify(adminTotpService, never()).setup(any(), any());
        verify(adminTotpService, never()).confirm(any(), any());
        verify(adminTotpService, never()).disable(any(), any(), any());
    }

    @Test
    void failedSetupConfirmAndDisablePublishSecurityAuditEvents() {
        when(adminTotpService.setup("admin@qros.test", "wrong"))
                .thenThrow(new BusinessException(ErrorCode.PASSWORD_INVALID));
        when(adminTotpService.confirm("admin@qros.test", "000000"))
                .thenThrow(new BusinessException(ErrorCode.INVALID_2FA_CODE));
        doThrow(new BusinessException(ErrorCode.INVALID_2FA_CODE))
                .when(adminTotpService)
                .disable("admin@qros.test", "pw", "000000");

        assertThatThrownBy(() -> controller.setupTotp(new TotpSetupRequest("wrong"), authentication, httpRequest))
                .isInstanceOf(BusinessException.class);
        assertThatThrownBy(() -> controller.confirmTotp(new TotpConfirmRequest("000000"), authentication, httpRequest))
                .isInstanceOf(BusinessException.class);
        assertThatThrownBy(() ->
                        controller.disableTotp(new TotpDisableRequest("pw", "000000"), authentication, httpRequest))
                .isInstanceOf(BusinessException.class);

        ArgumentCaptor<SecurityAuditEvent> captor = ArgumentCaptor.forClass(SecurityAuditEvent.class);
        verify(eventPublisher, org.mockito.Mockito.times(3)).publishEvent(captor.capture());

        assertThat(captor.getAllValues())
                .extracting(SecurityAuditEvent::eventType)
                .containsExactly("TOTP_SETUP_FAILED", "TOTP_CONFIRM_FAILED", "TOTP_DISABLE_FAILED");
        assertThat(captor.getAllValues()).allSatisfy(evt -> {
            assertThat(evt.severity()).isEqualTo("WARN");
            assertThat(evt.actorEmail()).isEqualTo("admin@qros.test");
            assertThat(evt.clientIp()).isEqualTo("203.0.113.55");
            assertThat(evt.targetType()).isEqualTo("AUTH_2FA");
        });
    }
}

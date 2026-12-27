package com.qros.core.config.security;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import com.qros.modules.payment.gateway.PayosGateway;
import com.qros.modules.settings.controller.SystemSettingsController;
import com.qros.modules.settings.dto.request.SystemSettingsUpdateRequest;
import com.qros.modules.settings.dto.response.PublicSettingsResponse;
import com.qros.modules.settings.dto.response.SystemSettingsResponse;
import com.qros.modules.settings.service.SystemSettingsService;
import com.qros.modules.subscription.gateway.SubscriptionPayosGateway;
import java.lang.reflect.Method;
import java.lang.reflect.RecordComponent;
import java.math.BigDecimal;
import java.time.LocalTime;
import java.util.Arrays;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;

class Group4SecurityHardeningTest {

    @Test
    void publicSettingsResponseExcludesInternalOperationalFlags() {
        List<String> componentNames = Arrays.stream(PublicSettingsResponse.class.getRecordComponents())
                .map(RecordComponent::getName)
                .toList();

        assertThat(componentNames)
                .doesNotContain(
                        "autoConfirmOrders",
                        "kitchenOverdueThresholdMinutes",
                        "autoPrintBill",
                        "newOrderNotificationEnabled",
                        "paymentNotificationEnabled",
                        "kitchenOverdueNotificationEnabled",
                        "allowSettlementWithUnfinishedItems");
    }

    @Test
    void settingsControllerMasksWifiPasswordOnlyForChef() {
        SystemSettingsService settingsService = mock(SystemSettingsService.class);
        SystemSettingsResponse full = new SystemSettingsResponse(
                1L,
                1L,
                "QROS",
                "0901234567",
                "hello@qros.vn",
                "123 St",
                "https://cdn.example/logo.png",
                "QROS-WiFi",
                "wifi-secret-value",
                LocalTime.of(8, 0),
                LocalTime.of(22, 0),
                "VND",
                BigDecimal.ZERO,
                BigDecimal.ZERO,
                true,
                false,
                true,
                true,
                15,
                false,
                20,
                true,
                true,
                true,
                false,
                null,
                null,
                null,
                "BILL",
                "Thanks",
                "80",
                true,
                true,
                true,
                true,
                true,
                false,
                true);
        when(settingsService.getSettings()).thenReturn(full);
        SystemSettingsController controller = new SystemSettingsController(settingsService);

        var chefAuth = new UsernamePasswordAuthenticationToken(
                "chef@qros.vn", null, List.of(new SimpleGrantedAuthority("ROLE_CHEF")));
        var cashierAuth = new UsernamePasswordAuthenticationToken(
                "cashier@qros.vn", null, List.of(new SimpleGrantedAuthority("ROLE_CASHIER")));

        assertThat(controller.getSettings(chefAuth).getData().wifiPassword()).isNull();
        assertThat(controller.getSettings(cashierAuth).getData().wifiPassword()).isEqualTo("wifi-secret-value");
    }

    @Test
    void logoUrlAnnotationRequiresHttpsAndPayosReturnPathBlocksBackslash() throws Exception {
        jakarta.validation.constraints.Pattern pattern = SystemSettingsUpdateRequest.class
                .getDeclaredField("logoUrl")
                .getAnnotation(jakarta.validation.constraints.Pattern.class);
        assertThat(pattern.regexp()).contains("https://").doesNotContain("https?://");

        Method payosResolve = PayosGateway.class.getDeclaredMethod(
                "resolveReturnPath", String.class, com.qros.modules.payment.model.PaymentTransaction.class);
        payosResolve.setAccessible(true);
        PayosGateway payosGateway = new PayosGateway(null, null);
        assertThat(payosResolve.invoke(payosGateway, "/\\evil.example", null)).isEqualTo("/admin/tables");
        assertThat(payosResolve.invoke(payosGateway, "/admin/orders", null)).isEqualTo("/admin/orders");

        Method subResolve = SubscriptionPayosGateway.class.getDeclaredMethod("resolveReturnPath", String.class);
        subResolve.setAccessible(true);
        SubscriptionPayosGateway subGateway = new SubscriptionPayosGateway(null, null);
        assertThat(subResolve.invoke(subGateway, "/\\evil.example")).isEqualTo("/admin/billing");
        assertThat(subResolve.invoke(subGateway, "/admin/billing?ok=1")).isEqualTo("/admin/billing?ok=1");
    }
}

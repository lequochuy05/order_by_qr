package com.qros.modules.payment.gateway;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.qros.modules.payment.dto.internal.PaymentWebhookResult;
import com.qros.shared.config.AppProperties;
import com.qros.shared.exception.BusinessException;
import com.qros.shared.exception.ErrorCode;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import vn.payos.PayOS;
import vn.payos.exception.WebhookException;
import vn.payos.model.webhooks.Webhook;
import vn.payos.model.webhooks.WebhookData;
import vn.payos.service.blocking.webhooks.WebhooksService;

class PayosGatewayTest {

    private PayOS payOS;
    private WebhooksService webhooksService;
    private PayosGateway gateway;

    @BeforeEach
    void setUp() {
        payOS = mock(PayOS.class);
        webhooksService = mock(WebhooksService.class);
        when(payOS.webhooks()).thenReturn(webhooksService);
        gateway = new PayosGateway(payOS, new AppProperties());
    }

    @Test
    void verifyWebhookAlwaysVerifiesSignatureEvenForZeroOrderCode() {
        Webhook webhook = webhook("00", true, data(0L, 0L, "00", "pl-0", "test", "ref-0"));
        when(webhooksService.verify(webhook)).thenThrow(new WebhookException("Data not integrity"));

        assertThatThrownBy(() -> gateway.verifyWebhook(webhook))
                .isInstanceOfSatisfying(
                        BusinessException.class,
                        ex -> assertThat(ex.getErrorCode()).isEqualTo(ErrorCode.PAYMENT_WEBHOOK_INVALID));

        verify(webhooksService).verify(webhook);
    }

    @Test
    void verifyWebhookIgnoresSignedPayloadWhenSuccessIsFalseOrCodesAreNotSuccess() {
        WebhookData failedRootData = data(170000000123L, 50_000L, "00", "pl-1", "Order #1", "ref-1");
        Webhook failedRoot = webhook("00", false, failedRootData);
        when(webhooksService.verify(failedRoot)).thenReturn(failedRootData);
        assertThat(gateway.verifyWebhook(failedRoot)).isNull();

        WebhookData nonZeroRootCodeData = data(170000000124L, 50_000L, "00", "pl-2", "Order #2", "ref-2");
        Webhook nonZeroRootCode = webhook("01", true, nonZeroRootCodeData);
        when(webhooksService.verify(nonZeroRootCode)).thenReturn(nonZeroRootCodeData);
        assertThat(gateway.verifyWebhook(nonZeroRootCode)).isNull();

        WebhookData nonZeroDataCodeData = data(170000000125L, 50_000L, "09", "pl-3", "Order #3", "ref-3");
        Webhook nonZeroDataCode = webhook("00", true, nonZeroDataCodeData);
        when(webhooksService.verify(nonZeroDataCode)).thenReturn(nonZeroDataCodeData);
        assertThat(gateway.verifyWebhook(nonZeroDataCode)).isNull();
    }

    @Test
    void verifyWebhookIgnoresSignedPayosTestPings() {
        WebhookData zeroOrderData = data(0L, 0L, "00", "pl-zero", "test", "ref-0");
        Webhook zeroOrder = webhook("00", true, zeroOrderData);
        when(webhooksService.verify(zeroOrder)).thenReturn(zeroOrderData);
        assertThat(gateway.verifyWebhook(zeroOrder)).isNull();

        WebhookData dashboardPingData =
                data(123L, 3_000L, "00", "124c33293c43417ab7879e14c8d9eb18", "VQRIO123", "TF230204212323");
        Webhook dashboardPing = webhook("00", true, dashboardPingData);
        when(webhooksService.verify(dashboardPing)).thenReturn(dashboardPingData);
        assertThat(gateway.verifyWebhook(dashboardPing)).isNull();
    }

    @Test
    void verifyWebhookReturnsResultForValidSuccessfulPayment() {
        WebhookData paidData = data(900_000_000_042L, 49_000L, "00", "pl-pro-42", "QROS Pro", "FT260001");
        Webhook paidWebhook = webhook("00", true, paidData);
        when(webhooksService.verify(paidWebhook)).thenReturn(paidData);

        PaymentWebhookResult result = gateway.verifyWebhook(paidWebhook);

        assertThat(result).isNotNull();
        assertThat(result.gatewayOrderCode()).isEqualTo(900_000_000_042L);
        assertThat(result.amount()).isEqualByComparingTo("49000");
        assertThat(result.externalReference()).isEqualTo("pl-pro-42");
        assertThat(result.providerPayload()).contains("WEBHOOK_PAID");
    }

    @Test
    void buildPayosDescriptionStaysWithin25AsciiCharsWithoutHashSymbol() {
        assertThat(PayosGateway.buildPayosDescription(42L)).isEqualTo("QROS ORDER 42");
        String longDesc = PayosGateway.buildPayosDescription(1234567890123456789L);
        assertThat(longDesc).hasSizeLessThanOrEqualTo(25).doesNotContain("#");
    }

    private Webhook webhook(String code, Boolean success, WebhookData data) {
        Webhook webhook = new Webhook();
        webhook.setCode(code);
        webhook.setSuccess(success);
        webhook.setData(data);
        webhook.setSignature("valid-signature");
        return webhook;
    }

    private WebhookData data(
            Long orderCode, Long amount, String code, String paymentLinkId, String description, String reference) {
        WebhookData data = new WebhookData();
        data.setOrderCode(orderCode);
        data.setAmount(amount);
        data.setCode(code);
        data.setPaymentLinkId(paymentLinkId);
        data.setDescription(description);
        data.setReference(reference);
        return data;
    }
}

package com.qros.core.config;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import com.qros.modules.ai.controller.AiMenuDescriptionController;
import com.qros.modules.ai.controller.AiStaffController;
import com.qros.modules.ai.dto.request.AiMenuDescriptionRequest;
import com.qros.modules.ai.dto.request.AiStaffRequest;
import com.qros.shared.exception.BusinessException;
import com.qros.shared.exception.ErrorCode;
import com.qros.shared.subscription.PlanFeature;
import com.qros.shared.subscription.RequiresPlanFeature;
import com.qros.shared.subscription.SubscriptionEntitlementPort;
import java.security.Principal;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.web.method.HandlerMethod;

class SubscriptionFeatureInterceptorTest {

    private SubscriptionEntitlementPort entitlementPort;
    private SubscriptionFeatureInterceptor interceptor;

    @SuppressWarnings("unchecked")
    @BeforeEach
    void setUp() {
        entitlementPort = mock(SubscriptionEntitlementPort.class);
        ObjectProvider<SubscriptionEntitlementPort> provider = mock(ObjectProvider.class);
        when(provider.getIfAvailable()).thenReturn(entitlementPort);
        interceptor = new SubscriptionFeatureInterceptor(provider);
    }

    @Test
    void enforcesMethodLevelAndClassLevelAnnotationsAndSkipsUnannotatedHandlers() throws Exception {
        MockHttpServletRequest req = new MockHttpServletRequest();
        MockHttpServletResponse res = new MockHttpServletResponse();

        HandlerMethod openHandler = new HandlerMethod(new OpenController(), OpenController.class.getMethod("ping"));
        assertThat(interceptor.preHandle(req, res, openHandler)).isTrue();
        verifyNoInteractions(entitlementPort);

        HandlerMethod methodAnnotated =
                new HandlerMethod(new OpenController(), OpenController.class.getMethod("customerAiChat"));
        doThrow(new BusinessException(ErrorCode.PRO_PLAN_REQUIRED))
                .when(entitlementPort)
                .assertFeatureEnabled(PlanFeature.AI_CUSTOMER_ASSISTANT);

        assertThatThrownBy(() -> interceptor.preHandle(req, res, methodAnnotated))
                .isInstanceOf(BusinessException.class)
                .extracting("errorCode")
                .isEqualTo(ErrorCode.PRO_PLAN_REQUIRED);

        HandlerMethod classAnnotated =
                new HandlerMethod(new ProAiController(), ProAiController.class.getMethod("analyze"));
        assertThat(interceptor.preHandle(req, res, classAnnotated)).isTrue();
        verify(entitlementPort).assertFeatureEnabled(PlanFeature.AI_OPERATIONS_SUITE);
    }

    @Test
    void enforcesProOperationsSuiteOnAiMenuDescriptionAndAiStaffQueryControllers() throws Exception {
        MockHttpServletRequest req = new MockHttpServletRequest();
        MockHttpServletResponse res = new MockHttpServletResponse();
        doThrow(new BusinessException(ErrorCode.PRO_PLAN_REQUIRED))
                .when(entitlementPort)
                .assertFeatureEnabled(PlanFeature.AI_OPERATIONS_SUITE);

        AiMenuDescriptionController menuDescController = new AiMenuDescriptionController(null, null);
        HandlerMethod descHandler = new HandlerMethod(
                menuDescController,
                AiMenuDescriptionController.class.getMethod(
                        "generateDescription", AiMenuDescriptionRequest.class, Principal.class));

        assertThatThrownBy(() -> interceptor.preHandle(req, res, descHandler))
                .isInstanceOfSatisfying(
                        BusinessException.class,
                        ex -> assertThat(ex.getErrorCode()).isEqualTo(ErrorCode.PRO_PLAN_REQUIRED));

        AiStaffController staffController = new AiStaffController(null, null, null);
        HandlerMethod staffQueryHandler = new HandlerMethod(
                staffController, AiStaffController.class.getMethod("query", AiStaffRequest.class, Principal.class));

        assertThatThrownBy(() -> interceptor.preHandle(req, res, staffQueryHandler))
                .isInstanceOfSatisfying(
                        BusinessException.class,
                        ex -> assertThat(ex.getErrorCode()).isEqualTo(ErrorCode.PRO_PLAN_REQUIRED));
    }

    static class OpenController {
        public void ping() {}

        @RequiresPlanFeature(PlanFeature.AI_CUSTOMER_ASSISTANT)
        public void customerAiChat() {}
    }

    @RequiresPlanFeature(PlanFeature.AI_OPERATIONS_SUITE)
    static class ProAiController {
        public void analyze() {}
    }
}

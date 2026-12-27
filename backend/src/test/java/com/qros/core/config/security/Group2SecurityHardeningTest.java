package com.qros.core.config.security;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.qros.modules.ai.dto.request.AiChatRequest;
import com.qros.modules.ai.dto.request.AiMenuDescriptionRequest;
import com.qros.modules.ai.dto.request.AiRecipeAssistantRequest;
import com.qros.modules.ai.dto.request.AiStaffRequest;
import com.qros.modules.kitchen.dto.request.KitchenBatchStatusRequest;
import com.qros.modules.menu.dto.request.ItemOptionRequest;
import com.qros.modules.menu.dto.request.ItemOptionValueRequest;
import com.qros.modules.menu.dto.request.MenuItemRequest;
import com.qros.modules.order.controller.CustomerOrderController;
import com.qros.modules.order.model.enums.OrderItemStatus;
import com.qros.modules.order.service.OrderService;
import com.qros.modules.payment.controller.PublicSelfCheckoutController;
import com.qros.modules.payment.service.CustomerSelfCheckoutService;
import com.qros.modules.table.controller.PublicTableServiceRequestController;
import com.qros.modules.table.service.TableServiceRequestService;
import com.qros.shared.exception.BusinessException;
import com.qros.shared.exception.ErrorCode;
import jakarta.validation.Validation;
import jakarta.validation.Validator;
import java.io.IOException;
import java.lang.reflect.Method;
import java.lang.reflect.Parameter;
import java.math.BigDecimal;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Optional;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import org.junit.jupiter.api.Test;
import org.springframework.http.server.PathContainer;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.util.pattern.PathPattern;
import org.springframework.web.util.pattern.PathPatternParser;

class Group2SecurityHardeningTest {

    private final Validator validator =
            Validation.buildDefaultValidatorFactory().getValidator();

    @Test
    void rateLimitRulesCoverCurrentOrderAndAllPublicGetEndpoints() throws IOException {
        String yml = Files.readString(Path.of("src/main/resources/application.yml"));
        List<PathPattern> getPatterns = new ArrayList<>();
        Matcher matcher =
                Pattern.compile("path:\\s*(\\S+)\\s*\\n\\s*method:\\s*GET").matcher(yml);
        PathPatternParser parser = PathPatternParser.defaultInstance;
        while (matcher.find()) {
            getPatterns.add(parser.parse(matcher.group(1)));
        }

        List<String> expectedPublicGets = List.of(
                "/api/v1/public/tables/code/abc123def456/current-order",
                "/api/v1/public/settings",
                "/api/v1/public/catalog",
                "/api/v1/public/categories",
                "/api/v1/public/menu-items",
                "/api/v1/public/combos",
                "/api/v1/public/promotions/active",
                "/api/v1/public/tables/by-code/abc123def456",
                "/api/v1/public/weather",
                "/api/v1/public/tables/abc123def456/session-state",
                "/api/v1/public/tables/abc123def456/service-requests",
                "/api/v1/public/tables/abc123def456/self-checkout/42");

        for (String path : expectedPublicGets) {
            PathContainer container = PathContainer.parsePath(path);
            assertThat(getPatterns.stream().anyMatch(p -> p.matches(container)))
                    .as("Expected GET rate-limit rule matching %s", path)
                    .isTrue();
        }
    }

    @Test
    void publicSessionGetEndpointsRequireXSessionTokenHeaderWithoutQueryParam() throws Exception {
        for (Method method : List.of(
                CustomerOrderController.class.getMethod("getCurrentOrder", String.class, String.class),
                PublicTableServiceRequestController.class.getMethod("getCustomerState", String.class, String.class),
                PublicSelfCheckoutController.class.getMethod(
                        "syncSelfCheckoutStatus", String.class, Long.class, String.class))) {
            Parameter tokenParam = method.getParameters()[method.getParameterCount() - 1];
            assertThat(tokenParam.getAnnotation(RequestParam.class))
                    .as("%s must not accept sessionToken in query string", method.getName())
                    .isNull();
            RequestHeader header = tokenParam.getAnnotation(RequestHeader.class);
            assertThat(header).isNotNull();
            assertThat(header.value()).isEqualTo("X-Session-Token");
        }

        OrderService orderService = mock(OrderService.class);
        when(orderService.getPublicCurrentOrderBySession("TBL1", "tok-1")).thenReturn(Optional.empty());
        CustomerOrderController orderController = new CustomerOrderController(orderService);
        assertThatThrownBy(() -> orderController.getCurrentOrder("TBL1", " "))
                .isInstanceOfSatisfying(
                        BusinessException.class,
                        ex -> assertThat(ex.getErrorCode()).isEqualTo(ErrorCode.TABLE_SESSION_INVALID));
        orderController.getCurrentOrder("TBL1", "tok-1");
        verify(orderService).getPublicCurrentOrderBySession("TBL1", "tok-1");

        TableServiceRequestService srService = mock(TableServiceRequestService.class);
        PublicTableServiceRequestController srController = new PublicTableServiceRequestController(srService);
        assertThatThrownBy(() -> srController.getCustomerState("TBL1", null))
                .isInstanceOfSatisfying(
                        BusinessException.class,
                        ex -> assertThat(ex.getErrorCode()).isEqualTo(ErrorCode.TABLE_SESSION_INVALID));
        srController.getCustomerState("TBL1", "tok-2");
        verify(srService).getCustomerState("TBL1", "tok-2");

        CustomerSelfCheckoutService scService = mock(CustomerSelfCheckoutService.class);
        PublicSelfCheckoutController scController = new PublicSelfCheckoutController(scService);
        assertThatThrownBy(() -> scController.syncSelfCheckoutStatus("TBL1", 9L, ""))
                .isInstanceOfSatisfying(
                        BusinessException.class,
                        ex -> assertThat(ex.getErrorCode()).isEqualTo(ErrorCode.TABLE_SESSION_INVALID));
        scController.syncSelfCheckoutStatus("TBL1", 9L, "tok-3");
        verify(scService).syncSelfCheckoutStatus("TBL1", 9L, "tok-3");
    }

    @Test
    void aiAndDomainRequestDtosEnforceRoleAndCollectionSizeBounds() {
        List<AiChatRequest.ChatMessage> tooManyChat =
                Collections.nCopies(11, new AiChatRequest.ChatMessage("user", "hi"));
        assertThat(validator.validate(new AiChatRequest("hello", tooManyChat))).isNotEmpty();
        assertThat(validator.validate(
                        new AiChatRequest("hello", List.of(new AiChatRequest.ChatMessage("system", "x")))))
                .isNotEmpty();
        assertThat(validator.validate(
                        new AiChatRequest("hello", List.of(new AiChatRequest.ChatMessage("user", "a".repeat(2001))))))
                .isNotEmpty();
        assertThat(validator.validate(
                        new AiChatRequest("hello", List.of(new AiChatRequest.ChatMessage("model", "ok")))))
                .isEmpty();

        List<AiStaffRequest.StaffChatMessage> tooManyStaff =
                Collections.nCopies(11, new AiStaffRequest.StaffChatMessage("user", "hi"));
        assertThat(validator.validate(new AiStaffRequest("hello", tooManyStaff)))
                .isNotEmpty();
        assertThat(validator.validate(
                        new AiStaffRequest("hello", List.of(new AiStaffRequest.StaffChatMessage("tool", "x")))))
                .isNotEmpty();

        assertThat(validator.validate(
                        new AiMenuDescriptionRequest("Pho", "Main", "50000", Collections.nCopies(31, "Beef"))))
                .isNotEmpty();
        assertThat(validator.validate(new AiMenuDescriptionRequest("Pho", "Main", "50000", List.of("a".repeat(101)))))
                .isNotEmpty();

        assertThat(validator.validate(new AiRecipeAssistantRequest(
                        1L,
                        Collections.nCopies(51, new AiRecipeAssistantRequest.DraftRecipeLine(1L, BigDecimal.ONE)),
                        "vi")))
                .isNotEmpty();

        assertThat(validator.validate(
                        new KitchenBatchStatusRequest(Collections.nCopies(101, 1L), OrderItemStatus.COOKING)))
                .isNotEmpty();

        ItemOptionValueRequest val = new ItemOptionValueRequest(null, "Small", BigDecimal.ZERO);
        ItemOptionRequest validOpt = new ItemOptionRequest(null, "Size", false, 1, List.of(val));
        ItemOptionRequest oversizedOpt = new ItemOptionRequest(null, "Size", false, 1, Collections.nCopies(51, val));
        assertThat(validator.validate(oversizedOpt)).isNotEmpty();
        assertThat(validator.validate(new MenuItemRequest(
                        "Pho",
                        "desc",
                        null,
                        new BigDecimal("50000"),
                        1L,
                        true,
                        true,
                        0,
                        Collections.nCopies(31, validOpt),
                        0L)))
                .isNotEmpty();
    }
}

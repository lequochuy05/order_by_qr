package com.qros.core.config.security;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import com.qros.modules.auth.controller.ActiveSessionsController;
import com.qros.modules.auth.service.RefreshTokenService;
import com.qros.modules.kitchen.controller.KitchenController;
import com.qros.modules.kitchen.dto.request.KitchenItemStatusRequest;
import com.qros.modules.kitchen.service.KitchenService;
import com.qros.modules.menu.controller.CategoryController;
import com.qros.modules.menu.controller.ComboController;
import com.qros.modules.menu.controller.MenuItemController;
import com.qros.modules.menu.dto.request.CategoryRequest;
import com.qros.modules.menu.dto.request.ComboItemRequest;
import com.qros.modules.menu.dto.request.ComboRequest;
import com.qros.modules.menu.service.CategoryService;
import com.qros.modules.menu.service.ComboService;
import com.qros.modules.menu.service.MenuItemService;
import com.qros.modules.order.model.enums.OrderItemStatus;
import com.qros.modules.table.controller.DiningTableController;
import com.qros.modules.table.controller.TableSessionController;
import com.qros.modules.table.dto.request.CreateDiningTableRequest;
import com.qros.modules.table.dto.request.TableMergeRequest;
import com.qros.modules.table.service.DiningTableService;
import com.qros.modules.table.service.TableMergeService;
import com.qros.modules.table.service.TableSessionService;
import com.qros.modules.user.controller.CurrentUserController;
import com.qros.modules.user.dto.request.ProfileUpdateRequest;
import com.qros.modules.user.model.User;
import com.qros.modules.user.model.enums.UserRole;
import com.qros.modules.user.service.CurrentUserService;
import com.qros.modules.user.service.UserAvatarService;
import com.qros.modules.user.service.UserLookupService;
import com.qros.shared.ratelimit.ClientAddressResolver;
import com.qros.shared.security.JwtProperties;
import java.lang.reflect.Method;
import java.math.BigDecimal;
import java.security.Principal;
import java.util.Arrays;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.TreeSet;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.config.BeanDefinition;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.context.annotation.AnnotationConfigApplicationContext;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.ClassPathScanningCandidateComponentProvider;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.annotation.AnnotatedElementUtils;
import org.springframework.core.type.filter.AnnotationTypeFilter;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.access.expression.method.DefaultMethodSecurityExpressionHandler;
import org.springframework.security.access.expression.method.MethodSecurityExpressionHandler;
import org.springframework.security.access.hierarchicalroles.RoleHierarchy;
import org.springframework.security.access.hierarchicalroles.RoleHierarchyImpl;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.authentication.AuthenticationCredentialsNotFoundException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestMethod;
import org.springframework.web.bind.annotation.RestController;

class WriteEndpointMethodSecurityGuardTest {

    private static final Set<String> PUBLIC_WRITE_ENDPOINT_WHITELIST = Set.of(
            "ApiErrorController#handleError",
            "AiAssistantController#chat",
            "AuthController#login",
            "AuthController#verify2fa",
            "AuthController#resend2fa",
            "AuthController#refresh",
            "AuthController#logout",
            "AuthController#forgotPassword",
            "AuthController#resetPassword",
            "CustomerOrderController#createCustomerOrder",
            "CustomerOrderController#previewCustomerOrder",
            "PayosWebhookController#handlePayosWebhook",
            "PublicSelfCheckoutController#createSelfCheckout",
            "PublicSelfCheckoutController#cancelSelfCheckout",
            "PublicTableServiceRequestController#createServiceRequest",
            "PublicTableServiceRequestController#cancelServiceRequest",
            "PublicTableSessionController#startSession",
            "PublicTableSessionController#requestPayment",
            "PublicTableSessionController#heartbeat");

    static boolean isWriteMapping(Method method) {
        RequestMapping mapping = AnnotatedElementUtils.findMergedAnnotation(method, RequestMapping.class);
        if (mapping == null) {
            return false;
        }
        if (mapping.method().length == 0) {
            return true;
        }
        return Arrays.stream(mapping.method())
                .anyMatch(m -> m == RequestMethod.POST
                        || m == RequestMethod.PUT
                        || m == RequestMethod.PATCH
                        || m == RequestMethod.DELETE);
    }

    private static boolean hasPreAuthorize(Class<?> controllerClass, Method method) {
        return AnnotatedElementUtils.findMergedAnnotation(method, PreAuthorize.class) != null
                || AnnotatedElementUtils.findMergedAnnotation(controllerClass, PreAuthorize.class) != null;
    }

    @Test
    void allNonPublicWriteEndpointsDeclarePreAuthorizeAndWhitelistMatchesExactly() throws Exception {
        ClassPathScanningCandidateComponentProvider scanner = new ClassPathScanningCandidateComponentProvider(false);
        scanner.addIncludeFilter(new AnnotationTypeFilter(RestController.class));
        scanner.addIncludeFilter(new AnnotationTypeFilter(Controller.class));

        Set<BeanDefinition> candidates = scanner.findCandidateComponents("com.qros");
        assertThat(candidates).isNotEmpty();

        Set<String> unguardedWriteEndpoints = new TreeSet<>();
        int scannedControllers = 0;

        for (BeanDefinition candidate : candidates) {
            Class<?> controllerClass = Class.forName(candidate.getBeanClassName());
            scannedControllers++;
            for (Method method : controllerClass.getDeclaredMethods()) {
                if (isWriteMapping(method) && !hasPreAuthorize(controllerClass, method)) {
                    unguardedWriteEndpoints.add(controllerClass.getSimpleName() + "#" + method.getName());
                }
            }
        }

        assertThat(scannedControllers).isGreaterThan(0);
        assertThat(unguardedWriteEndpoints)
                .as("Unguarded write endpoints must match exact Class#method whitelist in both directions")
                .containsExactlyInAnyOrderElementsOf(PUBLIC_WRITE_ENDPOINT_WHITELIST);
    }

    @Test
    void isWriteMappingDetectsWriteAnnotationsAndRequestMappingMethods() throws Exception {
        assertThat(isWriteMapping(SampleMappings.class.getDeclaredMethod("getOnly")))
                .isFalse();
        assertThat(isWriteMapping(SampleMappings.class.getDeclaredMethod("requestGetOnly")))
                .isFalse();
        assertThat(isWriteMapping(SampleMappings.class.getDeclaredMethod("plainMethod")))
                .isFalse();

        assertThat(isWriteMapping(SampleMappings.class.getDeclaredMethod("post")))
                .isTrue();
        assertThat(isWriteMapping(SampleMappings.class.getDeclaredMethod("put")))
                .isTrue();
        assertThat(isWriteMapping(SampleMappings.class.getDeclaredMethod("patch")))
                .isTrue();
        assertThat(isWriteMapping(SampleMappings.class.getDeclaredMethod("delete")))
                .isTrue();
        assertThat(isWriteMapping(SampleMappings.class.getDeclaredMethod("requestEmptyMethods")))
                .isTrue();
        assertThat(isWriteMapping(SampleMappings.class.getDeclaredMethod("requestPost")))
                .isTrue();
        assertThat(isWriteMapping(SampleMappings.class.getDeclaredMethod("requestGetAndPatch")))
                .isTrue();
    }

    @Test
    void methodSecurityProxiesEnforcePreAuthorizeWithoutFilterChain() {
        try (AnnotationConfigApplicationContext ctx =
                new AnnotationConfigApplicationContext(MethodSecurityOnlyConfig.class)) {
            ComboController comboController = ctx.getBean(ComboController.class);
            CategoryController categoryController = ctx.getBean(CategoryController.class);
            MenuItemController menuItemController = ctx.getBean(MenuItemController.class);
            DiningTableController diningTableController = ctx.getBean(DiningTableController.class);
            KitchenController kitchenController = ctx.getBean(KitchenController.class);
            TableSessionController tableSessionController = ctx.getBean(TableSessionController.class);
            CurrentUserController currentUserController = ctx.getBean(CurrentUserController.class);
            ActiveSessionsController activeSessionsController = ctx.getBean(ActiveSessionsController.class);

            Principal principal = () -> "user@qros.vn";
            ComboRequest comboRequest = new ComboRequest(
                    "Combo 1",
                    null,
                    new BigDecimal("50000"),
                    true,
                    true,
                    0,
                    List.of(new ComboItemRequest(null, 1L, 1), new ComboItemRequest(null, 2L, 1)),
                    null);
            CategoryRequest categoryRequest = new CategoryRequest("Drinks", null, null, true, 0, null);
            CreateDiningTableRequest tableRequest = new CreateDiningTableRequest("T01", 4);
            TableMergeRequest mergeRequest = new TableMergeRequest(1L, List.of(1L, 2L), 4);
            KitchenItemStatusRequest kitchenStatusRequest = new KitchenItemStatusRequest(OrderItemStatus.COOKING);
            ProfileUpdateRequest profileUpdateRequest = new ProfileUpdateRequest("Staff Member", "0901234567");
            MockHttpServletRequest servletRequest = new MockHttpServletRequest();

            // comboController.create: STAFF & CHEF denied, MANAGER & ADMIN allowed
            asRole("STAFF");
            assertThatThrownBy(() -> comboController.create(comboRequest)).isInstanceOf(AccessDeniedException.class);
            asRole("CHEF");
            assertThatThrownBy(() -> comboController.create(comboRequest)).isInstanceOf(AccessDeniedException.class);
            asRole("MANAGER");
            comboController.create(comboRequest);
            asRole("ADMIN");
            comboController.create(comboRequest);

            // toggleAvailable: STAFF denied, CHEF & MANAGER allowed
            asRole("STAFF");
            assertThatThrownBy(() -> comboController.toggleAvailable(1L, 1L)).isInstanceOf(AccessDeniedException.class);
            assertThatThrownBy(() -> menuItemController.toggleAvailable(1L, 1L))
                    .isInstanceOf(AccessDeniedException.class);
            asRole("CHEF");
            comboController.toggleAvailable(1L, 1L);
            menuItemController.toggleAvailable(1L, 1L);
            asRole("MANAGER");
            comboController.toggleAvailable(1L, 1L);
            menuItemController.toggleAvailable(1L, 1L);

            // diningTable & category create: STAFF & CHEF denied, MANAGER allowed
            asRole("STAFF");
            assertThatThrownBy(() -> diningTableController.create(tableRequest))
                    .isInstanceOf(AccessDeniedException.class);
            assertThatThrownBy(() -> categoryController.create(categoryRequest))
                    .isInstanceOf(AccessDeniedException.class);
            asRole("CHEF");
            assertThatThrownBy(() -> diningTableController.create(tableRequest))
                    .isInstanceOf(AccessDeniedException.class);
            assertThatThrownBy(() -> categoryController.create(categoryRequest))
                    .isInstanceOf(AccessDeniedException.class);
            asRole("MANAGER");
            diningTableController.create(tableRequest);
            categoryController.create(categoryRequest);

            // kitchenController.updateItemStatus: STAFF denied, CHEF allowed
            asRole("STAFF");
            assertThatThrownBy(() -> kitchenController.updateItemStatus(1L, kitchenStatusRequest, principal))
                    .isInstanceOf(AccessDeniedException.class);
            asRole("CHEF");
            kitchenController.updateItemStatus(1L, kitchenStatusRequest, principal);

            // tableSessionController.merge & cancelMerge: CHEF denied, STAFF allowed
            asRole("CHEF");
            assertThatThrownBy(() -> tableSessionController.merge(mergeRequest, principal))
                    .isInstanceOf(AccessDeniedException.class);
            assertThatThrownBy(() -> tableSessionController.cancelMerge(10L)).isInstanceOf(AccessDeniedException.class);
            asRole("STAFF");
            tableSessionController.merge(mergeRequest, principal);
            tableSessionController.cancelMerge(10L);

            // self-service: unauthenticated denied, STAFF allowed
            SecurityContextHolder.clearContext();
            Authentication anon = null;
            assertThatThrownBy(() -> currentUserController.updateCurrentProfile(principal, profileUpdateRequest))
                    .isInstanceOf(AuthenticationCredentialsNotFoundException.class);
            assertThatThrownBy(() -> activeSessionsController.revokeOtherSessions(anon, servletRequest))
                    .isInstanceOf(AuthenticationCredentialsNotFoundException.class);

            Authentication staffAuth = asRole("STAFF");
            currentUserController.updateCurrentProfile(principal, profileUpdateRequest);
            activeSessionsController.revokeOtherSessions(staffAuth, servletRequest);
        } finally {
            SecurityContextHolder.clearContext();
        }
    }

    @AfterEach
    void clearSecurityContext() {
        SecurityContextHolder.clearContext();
    }

    private static Authentication asRole(String role) {
        Authentication auth = new UsernamePasswordAuthenticationToken(
                "user@qros.vn", "N/A", List.of(new SimpleGrantedAuthority("ROLE_" + role)));
        SecurityContextHolder.getContext().setAuthentication(auth);
        return auth;
    }

    static class SampleMappings {
        @GetMapping("/g")
        void getOnly() {}

        @RequestMapping(value = "/r", method = RequestMethod.GET)
        void requestGetOnly() {}

        void plainMethod() {}

        @PostMapping("/p")
        void post() {}

        @PutMapping("/u")
        void put() {}

        @PatchMapping("/pa")
        void patch() {}

        @DeleteMapping("/d")
        void delete() {}

        @RequestMapping("/any")
        void requestEmptyMethods() {}

        @RequestMapping(value = "/w", method = RequestMethod.POST)
        void requestPost() {}

        @RequestMapping(
                value = "/rw",
                method = {RequestMethod.GET, RequestMethod.PATCH})
        void requestGetAndPatch() {}
    }

    @Configuration
    @EnableMethodSecurity
    static class MethodSecurityOnlyConfig {

        @Bean
        RoleHierarchy roleHierarchy() {
            return RoleHierarchyImpl.fromHierarchy("ROLE_ADMIN > ROLE_MANAGER \n"
                    + "ROLE_MANAGER > ROLE_CASHIER \n"
                    + "ROLE_MANAGER > ROLE_CHEF \n"
                    + "ROLE_CASHIER > ROLE_STAFF");
        }

        @Bean
        static MethodSecurityExpressionHandler methodSecurityExpressionHandler(RoleHierarchy roleHierarchy) {
            DefaultMethodSecurityExpressionHandler handler = new DefaultMethodSecurityExpressionHandler();
            handler.setRoleHierarchy(roleHierarchy);
            return handler;
        }

        @Bean
        ComboController comboController() {
            return new ComboController(mock(ComboService.class));
        }

        @Bean
        CategoryController categoryController() {
            return new CategoryController(mock(CategoryService.class));
        }

        @Bean
        MenuItemController menuItemController() {
            return new MenuItemController(mock(MenuItemService.class));
        }

        @Bean
        DiningTableController diningTableController() {
            return new DiningTableController(mock(DiningTableService.class));
        }

        @Bean
        KitchenController kitchenController() {
            CurrentUserService currentUserService = mock(CurrentUserService.class);
            when(currentUserService.getCurrentUserId(any())).thenReturn(1L);
            return new KitchenController(mock(KitchenService.class), currentUserService);
        }

        @Bean
        TableSessionController tableSessionController() {
            CurrentUserService currentUserService = mock(CurrentUserService.class);
            when(currentUserService.getCurrentUserId(any())).thenReturn(1L);
            return new TableSessionController(
                    mock(TableMergeService.class), mock(TableSessionService.class), currentUserService);
        }

        @Bean
        CurrentUserController currentUserController() {
            return new CurrentUserController(mock(CurrentUserService.class), mock(UserAvatarService.class));
        }

        @Bean
        ActiveSessionsController activeSessionsController() {
            RefreshTokenService refreshTokenService = mock(RefreshTokenService.class);
            when(refreshTokenService.revokeOtherSessions(any(), any())).thenReturn(1);
            UserLookupService userLookupService = mock(UserLookupService.class);
            when(userLookupService.findByEmailIgnoreCase(any()))
                    .thenReturn(Optional.of(User.builder()
                            .id(1L)
                            .email("user@qros.vn")
                            .role(UserRole.STAFF)
                            .build()));
            JwtProperties jwtProperties = mock(JwtProperties.class);
            when(jwtProperties.getRefreshCookieName()).thenReturn("qros_refresh");
            return new ActiveSessionsController(
                    refreshTokenService,
                    userLookupService,
                    jwtProperties,
                    mock(ClientAddressResolver.class),
                    mock(ApplicationEventPublisher.class));
        }
    }
}

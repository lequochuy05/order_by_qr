package com.qros.core.config.security;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.qros.modules.auth.controller.ActiveSessionsController;
import com.qros.modules.auth.service.RefreshTokenService;
import com.qros.modules.kitchen.controller.KitchenController;
import com.qros.modules.kitchen.service.KitchenService;
import com.qros.modules.menu.controller.CategoryController;
import com.qros.modules.menu.controller.ComboController;
import com.qros.modules.menu.controller.MenuItemController;
import com.qros.modules.menu.service.CategoryService;
import com.qros.modules.menu.service.ComboService;
import com.qros.modules.menu.service.MenuItemService;
import com.qros.modules.table.controller.DiningTableController;
import com.qros.modules.table.controller.TableSessionController;
import com.qros.modules.table.service.DiningTableService;
import com.qros.modules.table.service.TableMergeService;
import com.qros.modules.table.service.TableSessionService;
import com.qros.modules.user.controller.CurrentUserController;
import com.qros.modules.user.model.User;
import com.qros.modules.user.model.enums.UserRole;
import com.qros.modules.user.service.CurrentUserService;
import com.qros.modules.user.service.UserAvatarService;
import com.qros.modules.user.service.UserLookupService;
import com.qros.shared.config.AppProperties;
import com.qros.shared.constants.ApiRoutes;
import com.qros.shared.ratelimit.ClientAddressResolver;
import com.qros.shared.ratelimit.RateLimitProperties;
import com.qros.shared.ratelimit.RedisRateLimiter;
import com.qros.shared.security.JwtAuthFilter;
import com.qros.shared.security.JwtProperties;
import com.qros.shared.security.JwtService;
import com.qros.shared.security.TokenBlacklistService;
import com.qros.shared.security.UserTokenVersionLookup;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.SpringBootConfiguration;
import org.springframework.boot.autoconfigure.EnableAutoConfiguration;
import org.springframework.boot.autoconfigure.ImportAutoConfiguration;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.boot.security.autoconfigure.SecurityAutoConfiguration;
import org.springframework.boot.security.autoconfigure.web.servlet.ServletWebSecurityAutoConfiguration;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.test.context.ContextConfiguration;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

@WebMvcTest(
        controllers = {
            ComboController.class,
            CategoryController.class,
            MenuItemController.class,
            DiningTableController.class,
            KitchenController.class,
            TableSessionController.class,
            CurrentUserController.class,
            ActiveSessionsController.class
        })
@ContextConfiguration(classes = WriteEndpointRbacSecurityTest.TestApplication.class)
@ImportAutoConfiguration({SecurityAutoConfiguration.class, ServletWebSecurityAutoConfiguration.class})
@Import({
    SecurityConfig.class,
    CorsConfig.class,
    JwtAuthFilter.class,
    ComboController.class,
    CategoryController.class,
    MenuItemController.class,
    DiningTableController.class,
    KitchenController.class,
    TableSessionController.class,
    CurrentUserController.class,
    ActiveSessionsController.class,
    WriteEndpointRbacSecurityTest.PropertiesConfiguration.class
})
class WriteEndpointRbacSecurityTest {

    private static final String COMBO_JSON =
            "{\"name\":\"Combo 1\",\"price\":50000,\"items\":[{\"menuItemId\":1,\"quantity\":1},{\"menuItemId\":2,\"quantity\":1}]}";
    private static final String CATEGORY_JSON = "{\"name\":\"Drinks\"}";
    private static final String MENU_ITEM_JSON = "{\"name\":\"Pho\",\"price\":45000,\"categoryId\":1}";
    private static final String TABLE_JSON = "{\"tableNumber\":\"T01\",\"capacity\":4}";
    private static final String TABLE_STATUS_JSON = "{\"status\":\"AVAILABLE\"}";
    private static final String KITCHEN_STATUS_JSON = "{\"status\":\"COOKING\"}";
    private static final String MERGE_JSON = "{\"primaryTableId\":1,\"tableIds\":[1,2],\"guestCount\":4}";
    private static final String PROFILE_JSON = "{\"fullName\":\"Staff Member\",\"phone\":\"0901234567\"}";

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private ComboService comboService;

    @MockitoBean
    private CategoryService categoryService;

    @MockitoBean
    private MenuItemService menuItemService;

    @MockitoBean
    private DiningTableService diningTableService;

    @MockitoBean
    private KitchenService kitchenService;

    @MockitoBean
    private TableMergeService tableMergeService;

    @MockitoBean
    private TableSessionService tableSessionService;

    @MockitoBean
    private CurrentUserService currentUserService;

    @MockitoBean
    private UserAvatarService userAvatarService;

    @MockitoBean
    private RefreshTokenService refreshTokenService;

    @MockitoBean
    private UserLookupService userLookupService;

    @MockitoBean
    private JwtProperties jwtProperties;

    @MockitoBean
    private JwtService jwtService;

    @MockitoBean
    private UserDetailsService userDetailsService;

    @MockitoBean
    private TokenBlacklistService tokenBlacklistService;

    @MockitoBean
    private UserTokenVersionLookup userTokenVersionLookup;

    @MockitoBean
    private RedisRateLimiter redisRateLimiter;

    @MockitoBean
    private ClientAddressResolver clientAddressResolver;

    @BeforeEach
    void setUp() {
        when(currentUserService.getCurrentUserId(any())).thenReturn(1L);
        when(jwtProperties.getRefreshCookieName()).thenReturn("qros_refresh");
        when(refreshTokenService.revokeOtherSessions(any(), any())).thenReturn(1);
        User stubUser =
                User.builder().id(1L).email("user@qros.vn").role(UserRole.STAFF).build();
        when(userLookupService.findByEmailIgnoreCase(any())).thenReturn(Optional.of(stubUser));
    }

    @Test
    void comboMutationsRestrictToManagerWhileToggleAvailableAllowsChef() throws Exception {
        mockMvc.perform(post(ApiRoutes.COMBOS)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(COMBO_JSON))
                .andExpect(status().isUnauthorized());

        for (String role : List.of("STAFF", "CASHIER", "CHEF")) {
            mockMvc.perform(post(ApiRoutes.COMBOS)
                            .with(user("u@qros.vn").roles(role))
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(COMBO_JSON))
                    .andExpect(status().isForbidden());
            mockMvc.perform(patch(ApiRoutes.COMBOS + "/1/toggle-active")
                            .param("version", "1")
                            .with(user("u@qros.vn").roles(role)))
                    .andExpect(status().isForbidden());
            mockMvc.perform(delete(ApiRoutes.COMBOS + "/1")
                            .param("version", "1")
                            .with(user("u@qros.vn").roles(role)))
                    .andExpect(status().isForbidden());
        }

        for (String role : List.of("MANAGER", "ADMIN")) {
            mockMvc.perform(post(ApiRoutes.COMBOS)
                            .with(user("m@qros.vn").roles(role))
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(COMBO_JSON))
                    .andExpect(status().isCreated());
            mockMvc.perform(patch(ApiRoutes.COMBOS + "/1/toggle-active")
                            .param("version", "1")
                            .with(user("m@qros.vn").roles(role)))
                    .andExpect(status().isOk());
            mockMvc.perform(delete(ApiRoutes.COMBOS + "/1")
                            .param("version", "1")
                            .with(user("m@qros.vn").roles(role)))
                    .andExpect(status().isOk());
        }

        mockMvc.perform(patch(ApiRoutes.COMBOS + "/1/toggle-available")).andExpect(status().isUnauthorized());
        for (String denied : List.of("STAFF", "CASHIER")) {
            mockMvc.perform(patch(ApiRoutes.COMBOS + "/1/toggle-available")
                            .with(user("d@qros.vn").roles(denied)))
                    .andExpect(status().isForbidden());
        }
        for (String allowed : List.of("CHEF", "MANAGER", "ADMIN")) {
            mockMvc.perform(patch(ApiRoutes.COMBOS + "/1/toggle-available")
                            .with(user("a@qros.vn").roles(allowed)))
                    .andExpect(status().isOk());
        }
    }

    @Test
    void categoryMenuItemAndDiningTableMutationsEnforceRoleMatrix() throws Exception {
        mockMvc.perform(post(ApiRoutes.CATEGORIES)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(CATEGORY_JSON))
                .andExpect(status().isUnauthorized());

        for (String denied : List.of("STAFF", "CASHIER", "CHEF")) {
            mockMvc.perform(post(ApiRoutes.CATEGORIES)
                            .with(user("d@qros.vn").roles(denied))
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(CATEGORY_JSON))
                    .andExpect(status().isForbidden());
            mockMvc.perform(post(ApiRoutes.MENU_ITEMS)
                            .with(user("d@qros.vn").roles(denied))
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(MENU_ITEM_JSON))
                    .andExpect(status().isForbidden());
            mockMvc.perform(post(ApiRoutes.TABLES)
                            .with(user("d@qros.vn").roles(denied))
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(TABLE_JSON))
                    .andExpect(status().isForbidden());
            mockMvc.perform(patch(ApiRoutes.TABLES + "/1/status")
                            .with(user("d@qros.vn").roles(denied))
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(TABLE_STATUS_JSON))
                    .andExpect(status().isForbidden());
        }

        for (String allowed : List.of("MANAGER", "ADMIN")) {
            mockMvc.perform(post(ApiRoutes.CATEGORIES)
                            .with(user("m@qros.vn").roles(allowed))
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(CATEGORY_JSON))
                    .andExpect(status().isCreated());
            mockMvc.perform(post(ApiRoutes.MENU_ITEMS)
                            .with(user("m@qros.vn").roles(allowed))
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(MENU_ITEM_JSON))
                    .andExpect(status().isCreated());
            mockMvc.perform(post(ApiRoutes.TABLES)
                            .with(user("m@qros.vn").roles(allowed))
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(TABLE_JSON))
                    .andExpect(status().isOk());
            mockMvc.perform(patch(ApiRoutes.TABLES + "/1/status")
                            .with(user("m@qros.vn").roles(allowed))
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(TABLE_STATUS_JSON))
                    .andExpect(status().isOk());
        }

        for (String denied : List.of("STAFF", "CASHIER")) {
            mockMvc.perform(patch(ApiRoutes.MENU_ITEMS + "/1/toggle-available")
                            .with(user("d@qros.vn").roles(denied)))
                    .andExpect(status().isForbidden());
        }
        for (String allowed : List.of("CHEF", "MANAGER", "ADMIN")) {
            mockMvc.perform(patch(ApiRoutes.MENU_ITEMS + "/1/toggle-available")
                            .with(user("a@qros.vn").roles(allowed)))
                    .andExpect(status().isOk());
        }
    }

    @Test
    void kitchenAndTableSessionMutationsEnforceRoleMatrix() throws Exception {
        for (String denied : List.of("STAFF", "CASHIER")) {
            mockMvc.perform(patch(ApiRoutes.KITCHEN + "/items/1/status")
                            .with(user("d@qros.vn").roles(denied))
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(KITCHEN_STATUS_JSON))
                    .andExpect(status().isForbidden());
            mockMvc.perform(delete(ApiRoutes.KITCHEN + "/items/1")
                            .with(user("d@qros.vn").roles(denied)))
                    .andExpect(status().isForbidden());
        }
        for (String allowed : List.of("CHEF", "MANAGER", "ADMIN")) {
            mockMvc.perform(patch(ApiRoutes.KITCHEN + "/items/1/status")
                            .with(user("a@qros.vn").roles(allowed))
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(KITCHEN_STATUS_JSON))
                    .andExpect(status().isOk());
            mockMvc.perform(delete(ApiRoutes.KITCHEN + "/items/1")
                            .with(user("a@qros.vn").roles(allowed)))
                    .andExpect(status().isOk());
        }

        mockMvc.perform(post(ApiRoutes.TABLE_SESSIONS + "/merge")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(MERGE_JSON))
                .andExpect(status().isUnauthorized());
        mockMvc.perform(post(ApiRoutes.TABLE_SESSIONS + "/10/cancel-merge")).andExpect(status().isUnauthorized());

        mockMvc.perform(post(ApiRoutes.TABLE_SESSIONS + "/merge")
                        .with(user("chef@qros.vn").roles("CHEF"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(MERGE_JSON))
                .andExpect(status().isForbidden());
        mockMvc.perform(post(ApiRoutes.TABLE_SESSIONS + "/10/cancel-merge")
                        .with(user("chef@qros.vn").roles("CHEF")))
                .andExpect(status().isForbidden());

        for (String allowed : List.of("STAFF", "CASHIER", "MANAGER", "ADMIN")) {
            mockMvc.perform(post(ApiRoutes.TABLE_SESSIONS + "/merge")
                            .with(user("s@qros.vn").roles(allowed))
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(MERGE_JSON))
                    .andExpect(status().isOk());
            mockMvc.perform(post(ApiRoutes.TABLE_SESSIONS + "/10/cancel-merge")
                            .with(user("s@qros.vn").roles(allowed)))
                    .andExpect(status().isOk());
        }
    }

    @Test
    void selfServiceWriteEndpointsRequireAuthenticationAndAllowStaffAndChef() throws Exception {
        mockMvc.perform(patch(ApiRoutes.USERS + "/me")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(PROFILE_JSON))
                .andExpect(status().isUnauthorized());
        mockMvc.perform(post(ApiRoutes.AUTH + "/sessions/revoke-others")).andExpect(status().isUnauthorized());

        for (String role : List.of("STAFF", "CHEF")) {
            mockMvc.perform(patch(ApiRoutes.USERS + "/me")
                            .with(user("user@qros.vn").roles(role))
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(PROFILE_JSON))
                    .andExpect(status().isOk());
            mockMvc.perform(post(ApiRoutes.AUTH + "/sessions/revoke-others")
                            .with(user("user@qros.vn").roles(role)))
                    .andExpect(status().isOk());
        }
    }

    @TestConfiguration
    @EnableConfigurationProperties({AppProperties.class, RateLimitProperties.class})
    static class PropertiesConfiguration {}

    @SpringBootConfiguration
    @EnableAutoConfiguration
    static class TestApplication {}
}

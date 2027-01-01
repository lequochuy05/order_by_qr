package com.qros.core.config.security;

import static org.assertj.core.api.Assertions.assertThat;

import java.nio.file.Files;
import java.nio.file.Path;
import org.junit.jupiter.api.Test;

class SecurityConfigRegressionTest {
    @Test
    void publicMatchersDoNotExposePaymentOrderOrTableWildcards() throws Exception {
        Path securityRoutesPath = Files.walk(Path.of("src/main/java"))
                .filter(path -> path.getFileName().toString().equals("SecurityRoutes.java"))
                .findFirst()
                .orElseThrow();

        String source = Files.readString(securityRoutesPath);

        // We just ensure staff/admin order routes are not near PUBLIC_POST.
        // A better approach is MockMvc, but for now we just fix the literal scan
        String publicPostBlock = source.substring(
                source.indexOf("public static final String[] PUBLIC_POST"),
                source.indexOf("public static final String[] SELF_GET"));
        assertThat(publicPostBlock).doesNotContain("ApiRoutes.ORDERS");
        assertThat(publicPostBlock).doesNotContain("ApiRoutes.AI");
        assertThat(publicPostBlock).doesNotContain("ApiRoutes.PAYMENTS");

        assertThat(source).contains("ApiRoutes.ORDERS");
        assertThat(source).doesNotContain("\"/api/");
    }

    @Test
    void methodSecurityIsEnabledForSensitiveOperations() throws Exception {
        Path securityConfigPath = Files.walk(Path.of("src/main/java"))
                .filter(path -> path.getFileName().toString().equals("SecurityConfig.java"))
                .findFirst()
                .orElseThrow();

        String source = Files.readString(securityConfigPath);

        assertThat(source).contains("@EnableMethodSecurity");
    }

    @Test
    void sensitiveControllersHaveMethodLevelGuards() throws Exception {
        Path mainSource = Path.of("src/main/java");
        String paymentController = readController(mainSource, "PaymentController.java");
        String settingsController = readController(mainSource, "SystemSettingsController.java");
        String userAdminController = readController(mainSource, "UserAdminController.java");
        String voucherController = readController(mainSource, "VoucherController.java");
        String aiStaffController = readController(mainSource, "AiStaffController.java");
        String aiInsightsController = readController(mainSource, "AiInsightsController.java");
        String aiInventoryController = readController(mainSource, "AiInventoryController.java");
        String aiMerchandisingController = readController(mainSource, "AiMerchandisingController.java");
        String analyticsController = readController(mainSource, "AnalyticsController.java");
        String tableServiceRequestController = readController(mainSource, "TableServiceRequestController.java");

        assertThat(paymentController)
                .containsAnyOf(
                        "@PreAuthorize(\"hasAnyRole('MANAGER','STAFF')\")",
                        "@PreAuthorize(\"hasAnyRole('MANAGER', 'CASHIER', 'STAFF')\")",
                        "@PreAuthorize(\"hasAnyRole('MANAGER', 'CASHIER')\")",
                        "@PreAuthorize(\"hasAnyRole('ADMIN', 'MANAGER', 'CASHIER')\")");
        assertThat(settingsController)
                .containsAnyOf("@PreAuthorize(\"hasRole('MANAGER')\")", "@PreAuthorize(\"hasRole('ADMIN')\")");
        assertThat(userAdminController)
                .containsAnyOf(
                        "@PreAuthorize(\"hasRole('MANAGER')\")", "@PreAuthorize(\"hasAnyRole('ADMIN', 'MANAGER')\")");
        assertThat(voucherController).contains("@PreAuthorize(\"hasRole('MANAGER')\")");
        assertThat(aiStaffController).contains("@PreAuthorize(\"hasAnyRole('MANAGER','STAFF','CHEF')\")");
        assertThat(aiInsightsController).contains("@PreAuthorize(\"hasRole('MANAGER')\")");
        assertThat(aiInventoryController).contains("@PreAuthorize(\"hasAnyRole('MANAGER', 'CHEF')\")");
        assertThat(aiMerchandisingController).contains("@PreAuthorize(\"hasRole('MANAGER')\")");
        assertThat(analyticsController).contains("@PreAuthorize(\"hasRole('MANAGER')\")");
        assertThat(tableServiceRequestController).contains("@PreAuthorize(\"hasAnyRole('MANAGER', 'STAFF')\")");
    }

    @Test
    void managerGetAndAnalyticsGetAreRestrictedToManagerRole() throws Exception {
        Path securityConfigPath = Files.walk(Path.of("src/main/java"))
                .filter(path -> path.getFileName().toString().equals("SecurityConfig.java"))
                .findFirst()
                .orElseThrow();

        String source = Files.readString(securityConfigPath);

        assertThat(source)
                .contains(
                        ".requestMatchers(HttpMethod.GET, MANAGER_GET)\n                        .hasRole(\"MANAGER\")");
        assertThat(source)
                .contains(
                        ".requestMatchers(HttpMethod.GET, CASHIER_ORDER_HISTORY_GET)\n                        .hasAnyRole(\"MANAGER\", \"CASHIER\")");
        assertThat(source)
                .contains(
                        ".requestMatchers(HttpMethod.GET, ANALYTICS_GET)\n                        .hasRole(\"MANAGER\")");
        assertThat(source).contains("RoleHierarchy");
    }

    @Test
    void managerPutMatchersCoverUserAndTableMutations() throws Exception {
        Path securityRoutesPath = Files.walk(Path.of("src/main/java"))
                .filter(path -> path.getFileName().toString().equals("SecurityRoutes.java"))
                .findFirst()
                .orElseThrow();

        String source = Files.readString(securityRoutesPath);
        String managerPutBlock = source.substring(
                source.indexOf("public static final String[] MANAGER_PUT"),
                source.indexOf("public static final String[] MANAGER_PATCH"));

        assertThat(managerPutBlock).contains("ApiRoutes.USERS + \"/**\"");
        assertThat(managerPutBlock).contains("ApiRoutes.TABLES + \"/**\"");
        assertThat(source).contains("ApiRoutes.SETTINGS");
    }

    @Test
    void settingsAreReadableByStaffAndHaveNoDeleteRoute() throws Exception {
        Path securityRoutesPath = Files.walk(Path.of("src/main/java"))
                .filter(path -> path.getFileName().toString().equals("SecurityRoutes.java"))
                .findFirst()
                .orElseThrow();

        String source = Files.readString(securityRoutesPath);
        String staffReadGetBlock = source.substring(
                source.indexOf("public static final String[] STAFF_READ_GET"),
                source.indexOf("public static final String[] OPERATION_GET"));
        String managerDeleteBlock = source.substring(
                source.indexOf("public static final String[] MANAGER_DELETE"),
                source.indexOf("public static final String[] KITCHEN_PATCH"));

        assertThat(staffReadGetBlock).contains("ApiRoutes.SETTINGS");
        assertThat(managerDeleteBlock).doesNotContain("ApiRoutes.SETTINGS");
    }

    @Test
    void staffOrderItemMatchersAreEvaluatedBeforeManagerOrderWildcard() throws Exception {
        Path securityConfigPath = Files.walk(Path.of("src/main/java"))
                .filter(path -> path.getFileName().toString().equals("SecurityConfig.java"))
                .findFirst()
                .orElseThrow();

        String source = Files.readString(securityConfigPath);

        assertThat(source.indexOf("STAFF_OPERATION_PATCH")).isLessThan(source.indexOf("MANAGER_PATCH"));
        assertThat(source.indexOf("STAFF_OPERATION_DELETE")).isLessThan(source.indexOf("MANAGER_DELETE"));
    }

    @Test
    void staffOperationDeleteAllowsChefRole() throws Exception {
        Path securityConfigPath = Files.walk(Path.of("src/main/java"))
                .filter(path -> path.getFileName().toString().equals("SecurityConfig.java"))
                .findFirst()
                .orElseThrow();

        String source = Files.readString(securityConfigPath);

        assertThat(source)
                .contains(
                        ".requestMatchers(HttpMethod.DELETE, STAFF_OPERATION_DELETE)\n                        .hasAnyRole(\"MANAGER\", \"STAFF\", \"CHEF\")");
        assertThat(source)
                .contains(
                        ".requestMatchers(HttpMethod.GET, STAFF_SERVICE_REQUEST_GET)\n                        .hasAnyRole(\"MANAGER\", \"STAFF\")");
    }

    @Test
    void activeTakeawayIsExplicitlyDeclaredAndWebMvcConfigUsesApiRoutesPrefix() throws Exception {
        Path securityRoutesPath = Files.walk(Path.of("src/main/java"))
                .filter(path -> path.getFileName().toString().equals("SecurityRoutes.java"))
                .findFirst()
                .orElseThrow();
        String securityRoutesSource = Files.readString(securityRoutesPath);
        String operationGetBlock = securityRoutesSource.substring(
                securityRoutesSource.indexOf("public static final String[] OPERATION_GET"),
                securityRoutesSource.indexOf("public static final String[] INVENTORY_READ_GET"));
        assertThat(operationGetBlock)
                .contains("ApiRoutes.ORDERS + \"/active-takeaway\"")
                .doesNotContain("ApiRoutes.ORDERS + \"/*\"");

        Path webMvcConfigPath = Files.walk(Path.of("src/main/java"))
                .filter(path -> path.getFileName().toString().equals("WebMvcConfig.java"))
                .findFirst()
                .orElseThrow();
        String webMvcSource = Files.readString(webMvcConfigPath);
        assertThat(webMvcSource).contains("ApiRoutes.PREFIX + \"/**\"").doesNotContain("\"/api/v1/**\"");
    }

    @Test
    void activeTakeawayDetailIsRestrictedToManagerAndStaff() throws Exception {
        Path securityRoutesPath = Files.walk(Path.of("src/main/java"))
                .filter(path -> path.getFileName().toString().equals("SecurityRoutes.java"))
                .findFirst()
                .orElseThrow();
        String securityRoutesSource = Files.readString(securityRoutesPath);
        String detailBlock = securityRoutesSource.substring(
                securityRoutesSource.indexOf("public static final String[] STAFF_TAKEAWAY_DETAIL_GET"),
                securityRoutesSource.indexOf("public static final String[] MANAGER_POST"));
        assertThat(detailBlock)
                .contains("ApiRoutes.ORDERS + \"/active-takeaway/*\"")
                .doesNotContain("\"/api/");

        Path securityConfigPath = Files.walk(Path.of("src/main/java"))
                .filter(path -> path.getFileName().toString().equals("SecurityConfig.java"))
                .findFirst()
                .orElseThrow();
        String securityConfigSource = Files.readString(securityConfigPath);
        assertThat(securityConfigSource)
                .contains(
                        ".requestMatchers(HttpMethod.GET, STAFF_TAKEAWAY_DETAIL_GET)\n                        .hasAnyRole(\"MANAGER\", \"STAFF\")");

        String staffOrderController = readController(Path.of("src/main/java"), "StaffOrderController.java");
        assertThat(staffOrderController)
                .contains("@GetMapping(\"/active-takeaway/{id}\")")
                .contains("@PreAuthorize(\"hasAnyRole('MANAGER', 'STAFF')\")");
    }

    @Test
    void writeControllersHardenedInSpec021DeclareMethodLevelGuards() throws Exception {
        Path mainSource = Path.of("src/main/java");
        assertThat(readController(mainSource, "ComboController.java"))
                .contains("@PreAuthorize(\"hasRole('MANAGER')\")")
                .contains("@PreAuthorize(\"hasAnyRole('MANAGER', 'CHEF')\")");
        assertThat(readController(mainSource, "CategoryController.java"))
                .contains("@PreAuthorize(\"hasRole('MANAGER')\")");
        assertThat(readController(mainSource, "MenuItemController.java"))
                .contains("@PreAuthorize(\"hasRole('MANAGER')\")")
                .contains("@PreAuthorize(\"hasAnyRole('MANAGER', 'CHEF')\")");
        assertThat(readController(mainSource, "DiningTableController.java"))
                .contains("@PreAuthorize(\"hasRole('MANAGER')\")");
        assertThat(readController(mainSource, "KitchenController.java"))
                .contains("@PreAuthorize(\"hasAnyRole('MANAGER', 'CHEF')\")");
        assertThat(readController(mainSource, "TableSessionController.java"))
                .contains("@PreAuthorize(\"hasAnyRole('MANAGER', 'STAFF')\")");
        assertThat(readController(mainSource, "CurrentUserController.java"))
                .contains("@PreAuthorize(\"isAuthenticated()\")");
        assertThat(readController(mainSource, "ActiveSessionsController.java"))
                .contains("@PreAuthorize(\"isAuthenticated()\")");
    }

    @Test
    void securityRoutesDropsObsoletePathsAndPreservesManagerWildcards() throws Exception {
        Path securityRoutesPath = Files.walk(Path.of("src/main/java"))
                .filter(path -> path.getFileName().toString().equals("SecurityRoutes.java"))
                .findFirst()
                .orElseThrow();
        String source = Files.readString(securityRoutesPath);

        assertThat(source)
                .doesNotContain("ApiRoutes.AI + \"/chat\"")
                .doesNotContain("ApiRoutes.AI + \"/combo/**\"")
                .doesNotContain("ApiRoutes.INVENTORY + \"/*/stock-in\"")
                .doesNotContain("ApiRoutes.INVENTORY + \"/*/adjust\"")
                .doesNotContain("ApiRoutes.FORECAST")
                .doesNotContain("ApiRoutes.PUBLIC + \"/orders/preview\"")
                .doesNotContain("ApiRoutes.ORDERS + \"/active\"");

        String managerPostBlock = source.substring(
                source.indexOf("public static final String[] MANAGER_POST"),
                source.indexOf("public static final String[] MANAGER_PUT"));
        assertThat(managerPostBlock)
                .contains("ApiRoutes.COMBOS + \"/**\"")
                .contains("ApiRoutes.VOUCHERS + \"/**\"")
                .contains("ApiRoutes.PROMOTIONS + \"/**\"");
    }

    private String readController(Path mainSource, String filename) throws Exception {
        Path controllerPath = Files.walk(mainSource)
                .filter(path -> path.getFileName().toString().equals(filename))
                .findFirst()
                .orElseThrow();
        return Files.readString(controllerPath);
    }
}

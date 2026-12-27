package com.qros.core.config.security;

import com.qros.shared.constants.ApiRoutes;

public final class SecurityRoutes {

    private SecurityRoutes() {}

    public static final String[] STATIC_AND_SYSTEM = {"/error", "/ws/**", "/actuator/health", "/actuator/health/**"};

    public static final String[] AUTH_PUBLIC_POST = {
        ApiRoutes.AUTH + "/login",
        ApiRoutes.AUTH + "/verify-2fa",
        ApiRoutes.AUTH + "/resend-2fa",
        ApiRoutes.AUTH + "/refresh",
        ApiRoutes.AUTH + "/logout",
        ApiRoutes.AUTH + "/forgot-password-email",
        ApiRoutes.AUTH + "/reset-password-email"
    };

    public static final String[] PUBLIC_GET = {
        ApiRoutes.PUBLIC + "/**", ApiRoutes.VOUCHERS + "/validate", ApiRoutes.RECOMMENDATIONS + "/**"
    };

    public static final String[] PUBLIC_POST = {
        ApiRoutes.PUBLIC + "/orders",
        ApiRoutes.PUBLIC + "/orders/preview",
        ApiRoutes.PUBLIC + "/tables/*/start-session",
        ApiRoutes.PUBLIC + "/tables/*/request-payment",
        ApiRoutes.PUBLIC + "/tables/*/service-requests",
        ApiRoutes.PUBLIC + "/tables/*/service-requests/*/cancel",
        ApiRoutes.PUBLIC + "/tables/*/self-checkout",
        ApiRoutes.PUBLIC + "/tables/*/self-checkout/*/cancel",
        ApiRoutes.PUBLIC + "/sessions/heartbeat",
        ApiRoutes.PUBLIC + "/ai/chat",
        ApiRoutes.WEBHOOKS + "/**"
    };

    public static final String[] SELF_GET = {
        ApiRoutes.USERS + "/me",
        ApiRoutes.AUTH + "/sessions",
        ApiRoutes.SUBSCRIPTION + "/current",
        ApiRoutes.SUBSCRIPTION + "/plans"
    };

    public static final String[] SELF_PATCH = {ApiRoutes.USERS + "/me", ApiRoutes.USERS + "/me/password"};

    public static final String[] SELF_POST = {ApiRoutes.USERS + "/me/avatar", ApiRoutes.AUTH + "/sessions/revoke-others"
    };

    public static final String[] SELF_DELETE = {ApiRoutes.AUTH + "/sessions/*"};

    public static final String[] ADMIN_GET = {
        "/actuator/prometheus",
        ApiRoutes.AUTH + "/2fa/status",
        ApiRoutes.SECURITY + "/audit-logs",
        ApiRoutes.SETTINGS + "/geocode"
    };

    public static final String[] ADMIN_POST = {
        ApiRoutes.AUTH + "/2fa/totp/*",
        ApiRoutes.SETTINGS + "/logo",
        ApiRoutes.SUBSCRIPTION + "/trial",
        ApiRoutes.SUBSCRIPTION + "/checkout",
        ApiRoutes.SUBSCRIPTION + "/invoices/*/sync",
        ApiRoutes.SUBSCRIPTION + "/invoices/*/cancel"
    };

    public static final String[] ADMIN_PUT = {ApiRoutes.SETTINGS};

    public static final String[] ADMIN_DELETE = {
        ApiRoutes.ORDERS + "/*", ApiRoutes.INVENTORY_ITEMS + "/*", ApiRoutes.SECURITY + "/users/*/sessions"
    };

    public static final String[] MANAGER_GET = {
        ApiRoutes.USERS, ApiRoutes.USERS + "/*", ApiRoutes.SUBSCRIPTION + "/invoices"
    };

    public static final String[] CASHIER_ORDER_HISTORY_GET = {
        ApiRoutes.ANALYTICS + "/orders/history",
        ApiRoutes.ANALYTICS + "/orders/summary",
        ApiRoutes.ORDERS,
        ApiRoutes.ORDERS + "/{id:\\d+}"
    };

    public static final String[] ANALYTICS_GET = {ApiRoutes.ANALYTICS + "/**", ApiRoutes.FORECAST + "/**"};

    public static final String[] STAFF_READ_GET = {
        ApiRoutes.CATEGORIES + "/**",
        ApiRoutes.MENU_ITEMS + "/**",
        ApiRoutes.COMBOS + "/**",
        ApiRoutes.VOUCHERS + "/**",
        ApiRoutes.PROMOTIONS + "/**",
        ApiRoutes.SETTINGS
    };

    public static final String[] OPERATION_GET = {
        ApiRoutes.ORDERS + "/active",
        ApiRoutes.ORDERS + "/active-takeaway",
        ApiRoutes.ORDERS + "/takeaway-today-summary",
        ApiRoutes.ORDERS + "/table-board",
        ApiRoutes.ORDERS + "/table/*/current",
        ApiRoutes.ORDERS + "/table/*/preview",
        ApiRoutes.TABLES,
        ApiRoutes.TABLES + "/**"
    };

    public static final String[] INVENTORY_READ_GET = {ApiRoutes.INVENTORY + "/**"};

    public static final String[] KITCHEN_GET = {ApiRoutes.KITCHEN + "/orders"};

    public static final String[] STAFF_SERVICE_REQUEST_GET = {
        ApiRoutes.TABLE_SERVICE_REQUESTS, ApiRoutes.TABLE_SERVICE_REQUESTS + "/**"
    };

    public static final String[] STAFF_TAKEAWAY_DETAIL_GET = {ApiRoutes.ORDERS + "/active-takeaway/*"};

    public static final String[] MANAGER_POST = {
        ApiRoutes.USERS,
        ApiRoutes.USERS + "/*/avatar",
        ApiRoutes.CATEGORIES + "/**",
        ApiRoutes.MENU_ITEMS + "/**",
        ApiRoutes.COMBOS + "/**",
        ApiRoutes.INVENTORY + "/**",
        ApiRoutes.TABLES,
        ApiRoutes.TABLES + "/**",
        ApiRoutes.VOUCHERS + "/**",
        ApiRoutes.PROMOTIONS + "/**",
        ApiRoutes.AI + "/chat",
        ApiRoutes.AI + "/insights/**",
        ApiRoutes.AI + "/merchandising/**",
        ApiRoutes.AI + "/menu-item/**",
        ApiRoutes.AI + "/combo/**"
    };

    public static final String[] MANAGER_PUT = {
        ApiRoutes.USERS + "/**",
        ApiRoutes.CATEGORIES + "/**",
        ApiRoutes.MENU_ITEMS + "/**",
        ApiRoutes.COMBOS + "/**",
        ApiRoutes.INVENTORY + "/**",
        ApiRoutes.TABLES + "/**",
        ApiRoutes.VOUCHERS + "/**",
        ApiRoutes.PROMOTIONS + "/**"
    };

    public static final String[] MANAGER_PATCH = {
        ApiRoutes.CATEGORIES + "/**",
        ApiRoutes.MENU_ITEMS + "/**",
        ApiRoutes.TABLES + "/**",
        ApiRoutes.VOUCHERS + "/**",
        ApiRoutes.PROMOTIONS + "/**",
        ApiRoutes.USERS + "/*/reset-password",
        ApiRoutes.USERS + "/**",
        ApiRoutes.COMBOS + "/**"
    };

    public static final String[] MANAGER_DELETE = {
        ApiRoutes.USERS + "/**",
        ApiRoutes.CATEGORIES + "/**",
        ApiRoutes.MENU_ITEMS + "/**",
        ApiRoutes.TABLES + "/**",
        ApiRoutes.VOUCHERS + "/**",
        ApiRoutes.PROMOTIONS + "/**",
        ApiRoutes.COMBOS + "/**",
        ApiRoutes.INVENTORY_RECIPES + "/*"
    };

    public static final String[] KITCHEN_PATCH = {
        ApiRoutes.KITCHEN + "/items/*/status",
        ApiRoutes.KITCHEN + "/items/*/prepared",
        ApiRoutes.KITCHEN + "/items/batch-status",
        ApiRoutes.MENU_ITEMS + "/*/toggle-available",
        ApiRoutes.COMBOS + "/*/toggle-available"
    };

    public static final String[] KITCHEN_DELETE = {ApiRoutes.KITCHEN + "/items/*"};

    public static final String[] INVENTORY_OPERATION_POST = {
        ApiRoutes.INVENTORY + "/*/stock-in",
        ApiRoutes.INVENTORY + "/*/adjust",
        ApiRoutes.INVENTORY_ITEMS + "/*/stock-in",
        ApiRoutes.INVENTORY_ITEMS + "/*/adjust",
        ApiRoutes.INVENTORY_ITEMS + "/batch-stock-in"
    };

    public static final String[] INVENTORY_AI_POST = {ApiRoutes.AI + "/inventory/**"};

    public static final String[] STAFF_AI_POST = {ApiRoutes.AI + "/staff/query", ApiRoutes.AI + "/staff/analyze-notes"};

    public static final String[] STAFF_OPERATION_POST = {
        ApiRoutes.ORDERS,
        ApiRoutes.ORDERS + "/preview",
        ApiRoutes.ORDERS + "/*/reconcile",
        ApiRoutes.TABLE_SESSIONS + "/merge",
        ApiRoutes.TABLE_SESSIONS + "/*/cancel-merge",
        ApiRoutes.TABLE_SESSIONS + "/*/close-empty"
    };

    public static final String[] STAFF_OPERATION_DELETE = {ApiRoutes.ORDER_ITEMS + "/*"};

    public static final String[] STAFF_OPERATION_PATCH = {
        ApiRoutes.ORDERS + "/*/status",
        ApiRoutes.ORDERS + "/*/cancel",
        ApiRoutes.ORDER_ITEMS + "/**",
        ApiRoutes.TABLE_SERVICE_REQUESTS + "/*/claim",
        ApiRoutes.TABLE_SERVICE_REQUESTS + "/*/resolve",
        ApiRoutes.TABLE_SERVICE_REQUESTS + "/*/cancel"
    };

    public static final String[] PAYMENT_ROUTES = {ApiRoutes.PAYMENTS, ApiRoutes.PAYMENTS + "/**"};
}

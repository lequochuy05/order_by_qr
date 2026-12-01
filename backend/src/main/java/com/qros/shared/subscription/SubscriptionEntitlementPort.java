package com.qros.shared.subscription;

import java.util.function.LongSupplier;

public interface SubscriptionEntitlementPort {

    boolean isFeatureEnabled(PlanFeature feature);

    void assertFeatureEnabled(PlanFeature feature);

    void assertTableLimitNotExceeded(long currentActiveTables);

    void assertUserLimitNotExceeded(long currentActiveUsers);

    default void assertTableLimitNotExceeded(LongSupplier currentActiveTablesSupplier) {
        assertTableLimitNotExceeded(currentActiveTablesSupplier.getAsLong());
    }

    default void assertUserLimitNotExceeded(LongSupplier currentActiveUsersSupplier) {
        assertUserLimitNotExceeded(currentActiveUsersSupplier.getAsLong());
    }
}

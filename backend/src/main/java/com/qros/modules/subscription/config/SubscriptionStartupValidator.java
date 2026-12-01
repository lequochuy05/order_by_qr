package com.qros.modules.subscription.config;

import com.qros.shared.subscription.SubscriptionProperties;
import java.math.BigDecimal;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.InitializingBean;
import org.springframework.core.env.Environment;
import org.springframework.core.env.Profiles;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class SubscriptionStartupValidator implements InitializingBean {

    public static final BigDecimal MIN_PRODUCTION_PRICE_VND = BigDecimal.valueOf(10_000);

    private final SubscriptionProperties subscriptionProperties;
    private final Environment environment;

    @Override
    public void afterPropertiesSet() {
        boolean allowTestPrices = environment.acceptsProfiles(Profiles.of("dev", "test"));
        validatePrice(
                "app.subscription.monthly-price-vnd", subscriptionProperties.getMonthlyPriceVnd(), allowTestPrices);
        validatePrice("app.subscription.yearly-price-vnd", subscriptionProperties.getYearlyPriceVnd(), allowTestPrices);
    }

    static void validatePrice(String propertyName, BigDecimal price, boolean allowTestPrices) {
        if (price == null || price.compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalStateException(propertyName + " must be configured to a positive amount");
        }
        if (!allowTestPrices && price.compareTo(MIN_PRODUCTION_PRICE_VND) < 0) {
            throw new IllegalStateException(propertyName
                    + " must be at least "
                    + MIN_PRODUCTION_PRICE_VND.toPlainString()
                    + " VND outside dev/test profiles");
        }
    }
}

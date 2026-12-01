package com.qros.modules.subscription.config;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatCode;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.qros.shared.subscription.SubscriptionProperties;
import java.math.BigDecimal;
import java.nio.file.Files;
import java.nio.file.Path;
import org.junit.jupiter.api.Test;
import org.springframework.mock.env.MockEnvironment;

class SubscriptionStartupValidatorTest {

    @Test
    void prodProfileAcceptsCommercialPricesAndRejectsTestPrices() {
        SubscriptionProperties props = new SubscriptionProperties();
        props.setMonthlyPriceVnd(BigDecimal.valueOf(49_000));
        props.setYearlyPriceVnd(BigDecimal.valueOf(599_000));

        MockEnvironment prodEnv = new MockEnvironment().withProperty("dummy", "1");
        prodEnv.setActiveProfiles("prod");
        SubscriptionStartupValidator validator = new SubscriptionStartupValidator(props, prodEnv);

        assertThatCode(validator::afterPropertiesSet).doesNotThrowAnyException();

        props.setMonthlyPriceVnd(BigDecimal.valueOf(2_000));
        assertThatThrownBy(validator::afterPropertiesSet)
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("app.subscription.monthly-price-vnd")
                .hasMessageContaining("10000");

        props.setMonthlyPriceVnd(BigDecimal.valueOf(49_000));
        props.setYearlyPriceVnd(BigDecimal.valueOf(5_000));
        assertThatThrownBy(validator::afterPropertiesSet)
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("app.subscription.yearly-price-vnd")
                .hasMessageContaining("10000");
    }

    @Test
    void devAndTestProfilesAllowLowTestPricesButRejectNonPositive() {
        SubscriptionProperties props = new SubscriptionProperties();
        props.setMonthlyPriceVnd(BigDecimal.valueOf(2_000));
        props.setYearlyPriceVnd(BigDecimal.valueOf(5_000));

        MockEnvironment devEnv = new MockEnvironment();
        devEnv.setActiveProfiles("dev");
        SubscriptionStartupValidator validator = new SubscriptionStartupValidator(props, devEnv);

        assertThatCode(validator::afterPropertiesSet).doesNotThrowAnyException();

        props.setMonthlyPriceVnd(BigDecimal.ZERO);
        assertThatThrownBy(validator::afterPropertiesSet)
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("positive amount");
    }

    @Test
    void prodYamlRequiresExplicitSubscriptionPricesWithoutTestDefaults() throws Exception {
        String prodYaml = Files.readString(Path.of("src/main/resources/application-prod.yml"));
        assertThat(prodYaml)
                .contains("monthly-price-vnd: ${SUBSCRIPTION_MONTHLY_PRICE_VND}")
                .contains("yearly-price-vnd: ${SUBSCRIPTION_YEARLY_PRICE_VND}");
    }
}

package com.qros.modules.settings.dto.response;

import static org.assertj.core.api.Assertions.assertThat;

import java.lang.reflect.Constructor;
import java.lang.reflect.RecordComponent;
import java.math.BigDecimal;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import org.junit.jupiter.api.Test;

class SystemSettingsResponseTest {

    private static final String WIFI_PASSWORD_FIELD = "wifiPassword";

    @Test
    void withoutWifiPasswordClearsOnlyWifiPasswordAndPreservesEveryDistinctField() throws Exception {
        SystemSettingsResponse original = new SystemSettingsResponse(
                101L,
                202L,
                "restaurant-name-1",
                "0901234567",
                "contact@qros.example",
                "123 Nguyen Hue",
                "https://cdn.qros.example/logo.png",
                "QROS-WiFi-5G",
                "secret-wifi-pass-999",
                LocalTime.of(6, 15),
                LocalTime.of(22, 45),
                "VND",
                new BigDecimal("8.50"),
                new BigDecimal("4.25"),
                true,
                false,
                true,
                false,
                17,
                true,
                23,
                false,
                true,
                false,
                true,
                "Da Nang",
                new BigDecimal("16.054400"),
                new BigDecimal("108.202200"),
                "HOA DON THANH TOAN",
                "Cam on quy khach",
                "80mm",
                true,
                false,
                true,
                false,
                true,
                false,
                true);

        RecordComponent[] components = SystemSettingsResponse.class.getRecordComponents();
        assertDistinctNonBooleanValues(original, components);

        SystemSettingsResponse masked = original.withoutWifiPassword();
        assertOnlyWifiPasswordCleared(original, masked, components);
    }

    @Test
    void withoutWifiPasswordDoesNotSwapAnyBooleanFlag() throws Exception {
        RecordComponent[] components = SystemSettingsResponse.class.getRecordComponents();
        Class<?>[] paramTypes =
                Arrays.stream(components).map(RecordComponent::getType).toArray(Class<?>[]::new);
        Constructor<SystemSettingsResponse> ctor = SystemSettingsResponse.class.getDeclaredConstructor(paramTypes);

        Object[] baseValues = new Object[components.length];
        List<Integer> booleanIndices = new ArrayList<>();
        int nonBoolSeq = 1;
        for (int i = 0; i < components.length; i++) {
            Class<?> type = components[i].getType();
            if (type == Boolean.class) {
                booleanIndices.add(i);
                baseValues[i] = Boolean.FALSE;
            } else if (type == Long.class) {
                baseValues[i] = 1000L + nonBoolSeq++;
            } else if (type == Integer.class) {
                baseValues[i] = 10 + nonBoolSeq++;
            } else if (type == BigDecimal.class) {
                baseValues[i] = new BigDecimal(nonBoolSeq++ + ".25");
            } else if (type == LocalTime.class) {
                baseValues[i] = LocalTime.of(nonBoolSeq++, 30);
            } else if (type == String.class) {
                baseValues[i] = "val-" + components[i].getName() + "-" + nonBoolSeq++;
            } else {
                throw new IllegalStateException(
                        "Unexpected component type: " + type + " for " + components[i].getName());
            }
        }

        assertThat(booleanIndices).isNotEmpty();

        for (int activeIndex : booleanIndices) {
            Object[] values = Arrays.copyOf(baseValues, baseValues.length);
            values[activeIndex] = Boolean.TRUE;

            SystemSettingsResponse original = ctor.newInstance(values);
            assertDistinctNonBooleanValues(original, components);

            SystemSettingsResponse masked = original.withoutWifiPassword();
            assertOnlyWifiPasswordCleared(original, masked, components);
        }
    }

    private static void assertDistinctNonBooleanValues(SystemSettingsResponse instance, RecordComponent[] components)
            throws Exception {
        Set<Object> seen = new HashSet<>();
        int nonBooleanCount = 0;
        for (RecordComponent component : components) {
            if (component.getType() == Boolean.class) {
                continue;
            }
            Object value = component.getAccessor().invoke(instance);
            assertThat(value)
                    .as("field %s must be non-null", component.getName())
                    .isNotNull();
            seen.add(value);
            nonBooleanCount++;
        }
        assertThat(seen)
                .as("all non-boolean fields in fixture must have distinct values")
                .hasSize(nonBooleanCount);
    }

    private static void assertOnlyWifiPasswordCleared(
            SystemSettingsResponse original, SystemSettingsResponse masked, RecordComponent[] components)
            throws Exception {
        for (RecordComponent component : components) {
            Object actual = component.getAccessor().invoke(masked);
            if (WIFI_PASSWORD_FIELD.equals(component.getName())) {
                assertThat(actual).as("wifiPassword must be cleared").isNull();
            } else {
                Object expected = component.getAccessor().invoke(original);
                assertThat(actual)
                        .as("field %s must be preserved unchanged", component.getName())
                        .isEqualTo(expected);
            }
        }
    }
}

package com.qros.shared.constants;

import java.math.BigDecimal;
import java.math.RoundingMode;

public final class NumericDefaults {

    public static final BigDecimal ZERO_MONEY = BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);

    private NumericDefaults() {}

    public static BigDecimal safeMoney(BigDecimal value) {
        return (value != null ? value : BigDecimal.ZERO).setScale(2, RoundingMode.HALF_UP);
    }

    public static long safeLong(Long value) {
        return value != null ? value : 0L;
    }
}

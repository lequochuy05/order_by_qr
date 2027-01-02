package com.qros.shared.pagination;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;

class SearchTextNormalizerTest {

    @Test
    void hashPrefixMatchesExactOrderIdOrImpossibleOnOverflow() {
        OrderSearchCriteria valid = OrderSearchCriteria.from("#5", null, null);
        assertThat(valid.impossibleMatch()).isFalse();
        assertThat(valid.exactOrderId()).isEqualTo(5L);
        assertThat(valid.rawLowerLikePattern()).isNull();

        OrderSearchCriteria overflow = OrderSearchCriteria.from("#99999999999999999999999999", null, null);
        assertThat(overflow.impossibleMatch()).isTrue();
    }

    @Test
    void pureDigitsMatchOrderIdOrTablePatternAndHandleOverflowSafely() {
        OrderSearchCriteria valid = OrderSearchCriteria.from("5", null, null);
        assertThat(valid.impossibleMatch()).isFalse();
        assertThat(valid.numericOrderId()).isEqualTo(5L);
        assertThat(valid.rawLowerLikePattern()).isEqualTo("%5%");

        OrderSearchCriteria overflow = OrderSearchCriteria.from("99999999999999999999999999", null, null);
        assertThat(overflow.impossibleMatch()).isFalse();
        assertThat(overflow.numericOrderId()).isNull();
        assertThat(overflow.rawLowerLikePattern()).isEqualTo("%99999999999999999999999999%");
    }

    @Test
    void preservesVietnameseDiacriticsForTableMatchingAndDetectsTakeawayAscii() {
        OrderSearchCriteria accentedTable = OrderSearchCriteria.from("Sân 1", null, null);
        assertThat(accentedTable.rawLowerLikePattern()).isEqualTo("%sân 1%");
        assertThat(accentedTable.matchesTakeaway()).isFalse();

        OrderSearchCriteria takeawayAccented = OrderSearchCriteria.from("mang về", null, null);
        assertThat(takeawayAccented.matchesTakeaway()).isTrue();
        assertThat(takeawayAccented.rawLowerLikePattern()).isEqualTo("%mang về%");

        OrderSearchCriteria takeawayAscii = OrderSearchCriteria.from("takeaway", null, null);
        assertThat(takeawayAscii.matchesTakeaway()).isTrue();
    }

    @Test
    void escapesSqlLikeWildcardsAndBackslashes() {
        OrderSearchCriteria wildcards = OrderSearchCriteria.from("100%_test\\a", null, null);
        assertThat(wildcards.rawLowerLikePattern()).isEqualTo("%100\\%\\_test\\\\a%");
    }
}

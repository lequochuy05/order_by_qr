package com.qros.shared.pagination;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.qros.shared.exception.BusinessException;
import com.qros.shared.exception.ErrorCode;
import java.time.LocalDateTime;
import org.junit.jupiter.api.Test;

class TimestampIdCursorTest {

    @Test
    void encodeDecodePreservesFullMicrosecondPrecision() {
        LocalDateTime ts = LocalDateTime.of(2027, 1, 2, 12, 30, 45, 123_456_789);
        String token = TimestampIdCursor.encode(ts, 987654321L);

        TimestampIdCursor decoded = TimestampIdCursor.decode(token);

        assertThat(decoded).isNotNull();
        assertThat(decoded.timestamp()).isEqualTo(LocalDateTime.of(2027, 1, 2, 12, 30, 45, 123_456_000));
        assertThat(decoded.id()).isEqualTo(987654321L);
    }

    @Test
    void decodeBlankOrNullReturnsNull() {
        assertThat(TimestampIdCursor.decode(null)).isNull();
        assertThat(TimestampIdCursor.decode("")).isNull();
        assertThat(TimestampIdCursor.decode("   ")).isNull();
    }

    @Test
    void decodeRejectsMalformedOrInvalidCursorsWithInvalidRequest() {
        assertThatThrownBy(() -> TimestampIdCursor.decode("!!!not-base64!!!"))
                .isInstanceOfSatisfying(
                        BusinessException.class,
                        ex -> assertThat(ex.getErrorCode()).isEqualTo(ErrorCode.INVALID_REQUEST));

        String negativeId = java.util.Base64.getUrlEncoder()
                .withoutPadding()
                .encodeToString("2027-01-02T12:30:45.123456|-5".getBytes(java.nio.charset.StandardCharsets.UTF_8));
        assertThatThrownBy(() -> TimestampIdCursor.decode(negativeId))
                .isInstanceOfSatisfying(
                        BusinessException.class,
                        ex -> assertThat(ex.getErrorCode()).isEqualTo(ErrorCode.INVALID_REQUEST));

        String missingPipe = java.util.Base64.getUrlEncoder()
                .withoutPadding()
                .encodeToString("2027-01-02T12:30:45.123456".getBytes(java.nio.charset.StandardCharsets.UTF_8));
        assertThatThrownBy(() -> TimestampIdCursor.decode(missingPipe))
                .isInstanceOfSatisfying(
                        BusinessException.class,
                        ex -> assertThat(ex.getErrorCode()).isEqualTo(ErrorCode.INVALID_REQUEST));
    }

    @Test
    void clampSizeUsesDefaultAndMaxBounds() {
        assertThat(TimestampIdCursor.clampSize(0, 25, 100)).isEqualTo(25);
        assertThat(TimestampIdCursor.clampSize(-10, 20, 100)).isEqualTo(20);
        assertThat(TimestampIdCursor.clampSize(15, 25, 100)).isEqualTo(15);
        assertThat(TimestampIdCursor.clampSize(500, 25, 100)).isEqualTo(100);
    }
}

package com.qros.shared.pagination;

import com.qros.shared.exception.BusinessException;
import com.qros.shared.exception.ErrorCode;
import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;
import java.util.Base64;

/**
 * Opaque Base64URL codec for keyset cursors composed of a PostgreSQL timestamp
 * (preserving full microsecond precision) and a strictly positive entity ID.
 */
public record TimestampIdCursor(LocalDateTime timestamp, long id) {

    private static final String SEPARATOR = "|";
    private static final Base64.Encoder ENCODER = Base64.getUrlEncoder().withoutPadding();
    private static final Base64.Decoder DECODER = Base64.getUrlDecoder();
    private static final DateTimeFormatter FORMATTER = DateTimeFormatter.ISO_LOCAL_DATE_TIME;

    public TimestampIdCursor {
        if (timestamp == null) {
            throw new BusinessException(ErrorCode.INVALID_REQUEST, "Invalid pagination cursor");
        }
        if (id <= 0) {
            throw new BusinessException(ErrorCode.INVALID_REQUEST, "Invalid pagination cursor");
        }
        timestamp = timestamp.truncatedTo(ChronoUnit.MICROS);
    }

    public static String encode(LocalDateTime timestamp, Long id) {
        if (timestamp == null || id == null || id <= 0) {
            throw new BusinessException(ErrorCode.INVALID_REQUEST, "Invalid pagination cursor");
        }
        String payload = FORMATTER.format(timestamp.truncatedTo(ChronoUnit.MICROS)) + SEPARATOR + id;
        return ENCODER.encodeToString(payload.getBytes(StandardCharsets.UTF_8));
    }

    public static TimestampIdCursor decode(String raw) {
        if (raw == null || raw.isBlank()) {
            return null;
        }
        try {
            byte[] decodedBytes = DECODER.decode(raw.trim());
            String payload = new String(decodedBytes, StandardCharsets.UTF_8);
            int sepIdx = payload.indexOf(SEPARATOR);
            if (sepIdx <= 0 || sepIdx != payload.lastIndexOf(SEPARATOR) || sepIdx >= payload.length() - 1) {
                throw new BusinessException(ErrorCode.INVALID_REQUEST, "Invalid pagination cursor");
            }
            LocalDateTime ts = LocalDateTime.parse(payload.substring(0, sepIdx), FORMATTER);
            long id = Long.parseLong(payload.substring(sepIdx + 1));
            return new TimestampIdCursor(ts, id);
        } catch (BusinessException ex) {
            throw ex;
        } catch (RuntimeException ex) {
            throw new BusinessException(ErrorCode.INVALID_REQUEST, "Invalid pagination cursor");
        }
    }

    public static int clampSize(int requested, int defaultSize, int maxSize) {
        if (requested <= 0) {
            return defaultSize;
        }
        return Math.min(requested, maxSize);
    }
}

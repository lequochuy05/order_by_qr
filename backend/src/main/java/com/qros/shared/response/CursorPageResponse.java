package com.qros.shared.response;

import java.util.List;

/**
 * Flat cursor (keyset) pagination envelope shared across append-only REST endpoints.
 */
public record CursorPageResponse<T>(List<T> content, int size, boolean hasNext, String nextCursor) {

    public CursorPageResponse {
        content = content == null ? List.of() : List.copyOf(content);
    }

    public static <T> CursorPageResponse<T> empty(int size) {
        return new CursorPageResponse<>(List.of(), Math.max(0, size), false, null);
    }
}

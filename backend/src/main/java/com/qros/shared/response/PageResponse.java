package com.qros.shared.response;

import java.util.List;
import org.springframework.data.domain.Page;

/**
 * Stable, flat pagination envelope shared across all paginated REST endpoints.
 */
public record PageResponse<T>(
        List<T> content, int number, int size, long totalElements, int totalPages, boolean first, boolean last) {

    public PageResponse {
        content = content == null ? List.of() : List.copyOf(content);
    }

    public static <T> PageResponse<T> from(Page<T> page) {
        if (page == null) {
            return new PageResponse<>(List.of(), 0, 0, 0L, 0, true, true);
        }
        return new PageResponse<>(
                page.getContent(),
                page.getNumber(),
                page.getSize(),
                page.getTotalElements(),
                page.getTotalPages(),
                page.isFirst(),
                page.isLast());
    }
}

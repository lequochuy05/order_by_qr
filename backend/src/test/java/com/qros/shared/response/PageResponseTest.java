package com.qros.shared.response;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;

class PageResponseTest {

    @Test
    void wrapsSpringPageIntoFlatImmutableEnvelope() {
        PageImpl<String> springPage = new PageImpl<>(List.of("A", "B"), PageRequest.of(1, 2), 5);

        PageResponse<String> response = PageResponse.from(springPage);

        assertThat(response.content()).containsExactly("A", "B");
        assertThat(response.number()).isEqualTo(1);
        assertThat(response.size()).isEqualTo(2);
        assertThat(response.totalElements()).isEqualTo(5L);
        assertThat(response.totalPages()).isEqualTo(3);
        assertThat(response.first()).isFalse();
        assertThat(response.last()).isFalse();
    }

    @Test
    void handlesNullPageGracefully() {
        PageResponse<Object> response = PageResponse.from(null);

        assertThat(response.content()).isEmpty();
        assertThat(response.totalElements()).isZero();
        assertThat(response.totalPages()).isZero();
        assertThat(response.first()).isTrue();
        assertThat(response.last()).isTrue();
    }
}

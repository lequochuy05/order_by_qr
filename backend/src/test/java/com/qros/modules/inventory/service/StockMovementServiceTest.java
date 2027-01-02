package com.qros.modules.inventory.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import com.qros.modules.inventory.dto.response.StockMovementResponse;
import com.qros.modules.inventory.mapper.StockMovementMapper;
import com.qros.modules.inventory.model.StockMovement;
import com.qros.modules.inventory.model.enums.StockMovementType;
import com.qros.modules.inventory.repository.StockMovementCursorRow;
import com.qros.modules.inventory.repository.StockMovementRepository;
import com.qros.shared.pagination.TimestampIdCursor;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import org.junit.jupiter.api.Test;

class StockMovementServiceTest {

    @Test
    void findCursorCombinesFiltersPreservesOrderAndSetsNextCursor() {
        StockMovementRepository repository = mock(StockMovementRepository.class);
        StockMovementMapper mapper = new StockMovementMapper();
        StockMovementService service = new StockMovementService(repository, mapper);

        LocalDateTime ts1 = LocalDateTime.of(2027, 1, 2, 12, 0, 0, 654_321_000);
        LocalDateTime ts2 = LocalDateTime.of(2027, 1, 2, 12, 0, 0, 654_320_000);
        LocalDateTime ts3 = LocalDateTime.of(2027, 1, 2, 11, 0, 0, 0);

        when(repository.findCursorRows(5L, 7L, StockMovementType.STOCK_IN, null, 3))
                .thenReturn(List.of(
                        new StockMovementCursorRow(30L, ts1),
                        new StockMovementCursorRow(20L, ts2),
                        new StockMovementCursorRow(10L, ts3)));
        when(repository.findDistinctByIdIn(List.of(30L, 20L)))
                .thenReturn(List.of(
                        StockMovement.builder()
                                .id(20L)
                                .type(StockMovementType.STOCK_IN)
                                .quantity(BigDecimal.ONE)
                                .quantityBefore(BigDecimal.ZERO)
                                .quantityAfter(BigDecimal.ONE)
                                .build(),
                        StockMovement.builder()
                                .id(30L)
                                .type(StockMovementType.STOCK_IN)
                                .quantity(BigDecimal.TEN)
                                .quantityBefore(BigDecimal.ONE)
                                .quantityAfter(BigDecimal.valueOf(11))
                                .build()));

        var res = service.findCursor(5L, 7L, StockMovementType.STOCK_IN, null, 2);

        assertThat(res.hasNext()).isTrue();
        assertThat(res.content()).extracting(StockMovementResponse::id).containsExactly(30L, 20L);
        var decoded = TimestampIdCursor.decode(res.nextCursor());
        assertThat(decoded.timestamp()).isEqualTo(ts2);
        assertThat(decoded.id()).isEqualTo(20L);
    }
}

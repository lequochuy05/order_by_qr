package com.qros.modules.inventory.service;

import com.qros.modules.inventory.dto.response.StockMovementResponse;
import com.qros.modules.inventory.mapper.StockMovementMapper;
import com.qros.modules.inventory.model.InventoryItem;
import com.qros.modules.inventory.model.StockMovement;
import com.qros.modules.inventory.model.enums.StockMovementType;
import com.qros.modules.inventory.repository.StockMovementCursorRow;
import com.qros.modules.inventory.repository.StockMovementRepository;
import com.qros.modules.order.model.OrderItem;
import com.qros.shared.pagination.TimestampIdCursor;
import com.qros.shared.response.CursorPageResponse;
import java.math.BigDecimal;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.lang.NonNull;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class StockMovementService {

    private final StockMovementRepository stockMovementRepository;
    private final StockMovementMapper stockMovementMapper;

    @Transactional(readOnly = true)
    public Page<StockMovementResponse> findAll(Pageable pageable) {
        return stockMovementRepository.findAll(pageable).map(stockMovementMapper::toResponse);
    }

    @Transactional(readOnly = true)
    public Page<StockMovementResponse> findByInventoryItemId(@NonNull Long inventoryItemId, Pageable pageable) {
        return stockMovementRepository
                .findByInventoryItemIdOrderByIdDesc(inventoryItemId, pageable)
                .map(stockMovementMapper::toResponse);
    }

    @Transactional(readOnly = true)
    public Page<StockMovementResponse> findByOrderItemId(@NonNull Long orderItemId, Pageable pageable) {
        return stockMovementRepository
                .findByOrderItemIdOrderByIdDesc(orderItemId, pageable)
                .map(stockMovementMapper::toResponse);
    }

    @Transactional(readOnly = true)
    public Page<StockMovementResponse> findByType(@NonNull StockMovementType type, Pageable pageable) {
        return stockMovementRepository.findByTypeOrderByIdDesc(type, pageable).map(stockMovementMapper::toResponse);
    }

    @Transactional(readOnly = true)
    public CursorPageResponse<StockMovementResponse> findCursor(
            Long inventoryItemId, Long orderItemId, StockMovementType type, String cursor, int size) {
        int safeSize = TimestampIdCursor.clampSize(size, 20, 100);
        TimestampIdCursor decodedCursor = TimestampIdCursor.decode(cursor);

        List<StockMovementCursorRow> rows =
                stockMovementRepository.findCursorRows(inventoryItemId, orderItemId, type, decodedCursor, safeSize + 1);
        if (rows.isEmpty()) {
            return CursorPageResponse.empty(safeSize);
        }

        boolean hasNext = rows.size() > safeSize;
        List<StockMovementCursorRow> pageRows = hasNext ? rows.subList(0, safeSize) : rows;
        List<Long> ids = pageRows.stream().map(StockMovementCursorRow::id).toList();

        Map<Long, StockMovement> byId = stockMovementRepository.findDistinctByIdIn(ids).stream()
                .collect(Collectors.toMap(
                        StockMovement::getId, Function.identity(), (left, right) -> left, LinkedHashMap::new));

        List<StockMovementResponse> content = ids.stream()
                .map(byId::get)
                .filter(java.util.Objects::nonNull)
                .map(stockMovementMapper::toResponse)
                .toList();

        String nextCursor = null;
        if (hasNext) {
            StockMovementCursorRow last = pageRows.get(pageRows.size() - 1);
            nextCursor = TimestampIdCursor.encode(last.createdAt(), last.id());
        }
        return new CursorPageResponse<>(content, safeSize, hasNext, nextCursor);
    }

    @Transactional
    public StockMovement recordMovement(
            @NonNull InventoryItem inventoryItem,
            OrderItem orderItem,
            @NonNull StockMovementType type,
            @NonNull BigDecimal quantity,
            @NonNull BigDecimal quantityBefore,
            @NonNull BigDecimal quantityAfter,
            String note) {
        StockMovement movement = stockMovementMapper.toEntity(
                inventoryItem, orderItem, type, quantity, quantityBefore, quantityAfter, note);

        return stockMovementRepository.save(movement);
    }
}

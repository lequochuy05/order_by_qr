package com.qros.modules.inventory.repository;

import java.time.LocalDateTime;

public record StockMovementCursorRow(Long id, LocalDateTime createdAt) {}

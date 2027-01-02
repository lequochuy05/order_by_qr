package com.qros.modules.order.repository;

import java.time.LocalDateTime;

public record OrderCursorRow(Long id, LocalDateTime createdAt) {}

package com.qros.modules.ai.service;

import com.qros.modules.ai.service.MenuContextProvider.MenuCatalogSnapshot;
import com.qros.modules.analytics.dto.projection.DayOfWeekTrafficProjection;
import com.qros.modules.analytics.dto.projection.HourlyTrafficProjection;
import com.qros.modules.analytics.dto.projection.TopSellingItemProjection;
import com.qros.modules.analytics.service.AnalyticsLookupService;
import com.qros.modules.menu.model.Combo;
import com.qros.modules.menu.model.MenuItem;
import com.qros.modules.menu.service.MenuCatalogLookupService;
import com.qros.modules.order.service.OrderLookupService;
import com.qros.modules.promotion.model.Promotion;
import com.qros.modules.promotion.service.PromotionLookupService;
import com.qros.modules.settings.dto.response.PublicSettingsResponse;
import com.qros.modules.settings.service.SystemSettingsService;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Loads and formats merchandising context (menu catalog, order co-occurrence, top sellers,
 * hourly/weekday traffic, operating hours, and active promotions) for AI merchandising engines.
 */
@Service
@RequiredArgsConstructor
public class MerchandisingContextProvider {

    static final int PAIRING_LOOKBACK_DAYS = 60;
    static final int TRAFFIC_LOOKBACK_DAYS = 30;
    private static final LocalTime DEFAULT_OPENING_TIME = LocalTime.of(8, 0);
    private static final LocalTime DEFAULT_CLOSING_TIME = LocalTime.of(22, 0);
    private static final DateTimeFormatter TIME_FORMATTER = DateTimeFormatter.ofPattern("HH:mm");

    private final MenuContextProvider menuContextProvider;
    private final MenuCatalogLookupService menuCatalogLookupService;
    private final OrderLookupService orderLookupService;
    private final AnalyticsLookupService analyticsLookupService;
    private final PromotionLookupService promotionLookupService;
    private final SystemSettingsService systemSettingsService;

    @Transactional(readOnly = true)
    public ComboContextData loadComboContext(LocalDateTime now) {
        LocalDate today = now.toLocalDate();
        MenuCatalogSnapshot snapshot = menuContextProvider.loadAvailableCatalog();
        Map<Long, MenuItem> availableItems = snapshot.menuItemsById();
        if (availableItems.size() < 2) {
            return new ComboContextData(availableItems, List.of(), List.of(), Set.of(), "");
        }

        List<CoOccurrencePair> validPairs = loadValidCoOccurrencePairs(now, availableItems);
        List<TopSellingItemProjection> topSellers = analyticsLookupService.topSellingItems(
                today.minusDays(TRAFFIC_LOOKBACK_DAYS - 1L), today.plusDays(1), 15);
        List<Combo> existingCombos = menuCatalogLookupService.findAllActiveCombosWithItems();
        Set<Set<Long>> existingSignatures = buildExistingComboSignatures(existingCombos);
        String formattedContext = buildComboContext(availableItems, validPairs, topSellers, existingCombos);

        return new ComboContextData(availableItems, validPairs, topSellers, existingSignatures, formattedContext);
    }

    @Transactional(readOnly = true)
    public PromotionContextData loadPromotionContext(LocalDate today) {
        List<HourlyTrafficProjection> hourlyTraffic = analyticsLookupService.hourlyOrderTraffic(
                today.minusDays(TRAFFIC_LOOKBACK_DAYS - 1L), today.plusDays(1));
        List<DayOfWeekTrafficProjection> dayTraffic = analyticsLookupService.dayOfWeekOrderTraffic(
                today.minusDays(TRAFFIC_LOOKBACK_DAYS - 1L), today.plusDays(1));
        PublicSettingsResponse settings = systemSettingsService.getPublicSettings();
        List<Promotion> existingPromotions = promotionLookupService.findAllWithDays();

        LocalTime openTime = resolveOpeningTime(settings);
        LocalTime closeTime = resolveClosingTime(settings, openTime);
        String formattedContext =
                buildTrafficContext(openTime, closeTime, hourlyTraffic, dayTraffic, existingPromotions);

        return new PromotionContextData(openTime, closeTime, hourlyTraffic, dayTraffic, formattedContext);
    }

    private List<CoOccurrencePair> loadValidCoOccurrencePairs(LocalDateTime now, Map<Long, MenuItem> availableItems) {
        List<Object[]> rawPairs = orderLookupService.findFrequentlyPairedMenuItems(
                now.minusDays(PAIRING_LOOKBACK_DAYS), PageRequest.of(0, 12));
        List<CoOccurrencePair> valid = new ArrayList<>();
        for (Object[] row : rawPairs) {
            if (row == null || row.length < 5 || !(row[0] instanceof Number) || !(row[2] instanceof Number)) {
                continue;
            }
            Long id1 = ((Number) row[0]).longValue();
            Long id2 = ((Number) row[2]).longValue();
            long count = row[4] instanceof Number num ? num.longValue() : 0L;
            if (availableItems.containsKey(id1) && availableItems.containsKey(id2) && !Objects.equals(id1, id2)) {
                valid.add(new CoOccurrencePair(id1, id2, count));
            }
        }
        return valid;
    }

    private static Set<Set<Long>> buildExistingComboSignatures(List<Combo> existingCombos) {
        Set<Set<Long>> signatures = new LinkedHashSet<>();
        for (Combo combo : existingCombos) {
            if (combo.getItems() == null) {
                continue;
            }
            Set<Long> itemIds = combo.getItems().stream()
                    .filter(ci -> !ci.isDeleted()
                            && ci.getMenuItem() != null
                            && ci.getMenuItem().getId() != null)
                    .map(ci -> ci.getMenuItem().getId())
                    .collect(Collectors.toSet());
            if (itemIds.size() >= 2) {
                signatures.add(itemIds);
            }
        }
        return signatures;
    }

    private static String buildComboContext(
            Map<Long, MenuItem> availableItems,
            List<CoOccurrencePair> pairs,
            List<TopSellingItemProjection> topSellers,
            List<Combo> existingCombos) {
        StringBuilder sb = new StringBuilder();
        sb.append("AVAILABLE_MENU_ITEMS:\n");
        availableItems.values().stream()
                .limit(45)
                .forEach(item -> sb.append("- id=")
                        .append(item.getId())
                        .append(" | name=")
                        .append(item.getName())
                        .append(" | category=")
                        .append(item.getCategory() != null ? item.getCategory().getName() : "N/A")
                        .append(" | priceVND=")
                        .append(safeCurrency(item.getPrice()))
                        .append('\n'));

        sb.append("FREQUENT_CO_OCCURRENCE_PAIRS:\n");
        if (pairs.isEmpty()) {
            sb.append("- NONE\n");
        } else {
            pairs.forEach(p -> sb.append("- [")
                    .append(p.firstId())
                    .append("] ")
                    .append(availableItems.get(p.firstId()).getName())
                    .append(" + [")
                    .append(p.secondId())
                    .append("] ")
                    .append(availableItems.get(p.secondId()).getName())
                    .append(" -> ")
                    .append(p.pairCount())
                    .append(" shared orders\n"));
        }

        sb.append("TOP_SELLING_ITEMS_30D:\n");
        topSellers.stream()
                .filter(t -> t != null && t.getMenuItemId() != null && availableItems.containsKey(t.getMenuItemId()))
                .forEach(t -> sb.append("- [")
                        .append(t.getMenuItemId())
                        .append("] ")
                        .append(t.getItemName())
                        .append(" | sold=")
                        .append(t.getQuantitySold())
                        .append('\n'));

        sb.append("EXISTING_COMBOS:\n");
        if (existingCombos.isEmpty()) {
            sb.append("- NONE\n");
        } else {
            existingCombos.forEach(c -> {
                String components = c.getItems() == null
                        ? ""
                        : c.getItems().stream()
                                .filter(ci -> !ci.isDeleted() && ci.getMenuItem() != null)
                                .map(ci -> ci.getMenuItem().getId() + ":"
                                        + ci.getMenuItem().getName())
                                .collect(Collectors.joining(", "));
                sb.append("- ")
                        .append(c.getName())
                        .append(" (price=")
                        .append(safeCurrency(c.getPrice()))
                        .append(") -> [")
                        .append(components)
                        .append("]\n");
            });
        }
        return sb.toString();
    }

    private static String buildTrafficContext(
            LocalTime openTime,
            LocalTime closeTime,
            List<HourlyTrafficProjection> hourlyTraffic,
            List<DayOfWeekTrafficProjection> dayTraffic,
            List<Promotion> existingPromotions) {
        StringBuilder sb = new StringBuilder();
        sb.append("OPERATING_HOURS: ")
                .append(openTime.format(TIME_FORMATTER))
                .append(" - ")
                .append(closeTime.format(TIME_FORMATTER))
                .append('\n');

        sb.append("HOURLY_TRAFFIC_30D:\n");
        if (hourlyTraffic.isEmpty()) {
            sb.append("- NO_ORDERS_RECORDED\n");
        } else {
            hourlyTraffic.stream()
                    .sorted(Comparator.comparingInt(h -> h.getHourOfDay() != null ? h.getHourOfDay() : 0))
                    .forEach(h -> sb.append("- hour=")
                            .append(h.getHourOfDay())
                            .append(":00 | orders=")
                            .append(h.getOrderCount())
                            .append(" | revenue=")
                            .append(safeCurrency(h.getRevenue()))
                            .append('\n'));
        }

        sb.append("WEEKDAY_TRAFFIC_30D:\n");
        if (dayTraffic.isEmpty()) {
            sb.append("- NO_ORDERS_RECORDED\n");
        } else {
            dayTraffic.stream()
                    .sorted(Comparator.comparingInt(d -> d.getIsoDayOfWeek() != null ? d.getIsoDayOfWeek() : 1))
                    .forEach(d -> sb.append("- ")
                            .append(DayOfWeek.of(Math.max(1, Math.min(7, d.getIsoDayOfWeek())))
                                    .name())
                            .append(" | orders=")
                            .append(d.getOrderCount())
                            .append('\n'));
        }

        sb.append("EXISTING_PROMOTIONS:\n");
        if (existingPromotions.isEmpty()) {
            sb.append("- NONE\n");
        } else {
            existingPromotions.forEach(p -> sb.append("- ")
                    .append(p.getName())
                    .append(" | ")
                    .append(p.getDiscountPercent())
                    .append('%')
                    .append(" | ")
                    .append(p.getStartTime())
                    .append('-')
                    .append(p.getEndTime())
                    .append(" | days=")
                    .append(p.getDaysOfWeek())
                    .append(" | active=")
                    .append(p.getActive())
                    .append('\n'));
        }
        return sb.toString();
    }

    private static LocalTime resolveOpeningTime(PublicSettingsResponse settings) {
        return settings != null && settings.openingTime() != null ? settings.openingTime() : DEFAULT_OPENING_TIME;
    }

    private static LocalTime resolveClosingTime(PublicSettingsResponse settings, LocalTime openTime) {
        if (settings != null
                && settings.closingTime() != null
                && settings.closingTime().isAfter(openTime.plusHours(1))) {
            return settings.closingTime();
        }
        return DEFAULT_CLOSING_TIME.isAfter(openTime.plusHours(1)) ? DEFAULT_CLOSING_TIME : openTime.plusHours(8);
    }

    private static BigDecimal safeCurrency(BigDecimal value) {
        return (value == null ? BigDecimal.ZERO : value).setScale(2, RoundingMode.HALF_UP);
    }

    public record CoOccurrencePair(Long firstId, Long secondId, long pairCount) {}

    public record ComboContextData(
            Map<Long, MenuItem> availableItems,
            List<CoOccurrencePair> validPairs,
            List<TopSellingItemProjection> topSellers,
            Set<Set<Long>> existingSignatures,
            String formattedContext) {}

    public record PromotionContextData(
            LocalTime openTime,
            LocalTime closeTime,
            List<HourlyTrafficProjection> hourlyTraffic,
            List<DayOfWeekTrafficProjection> dayTraffic,
            String formattedContext) {}
}

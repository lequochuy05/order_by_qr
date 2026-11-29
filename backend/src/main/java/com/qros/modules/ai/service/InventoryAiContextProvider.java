package com.qros.modules.ai.service;

import com.qros.modules.ai.dto.request.AiRecipeAssistantRequest;
import com.qros.modules.ai.dto.request.AiRecipeAssistantRequest.DraftRecipeLine;
import com.qros.modules.ai.dto.response.AiRecipeAssistantResponse.FoodCostAnalysis;
import com.qros.modules.ai.dto.response.AiRecipeAssistantResponse.SuggestedRecipeLine;
import com.qros.modules.ai.service.RestockForecastCalculator.ForecastEvaluation;
import com.qros.modules.ai.support.AiJsonExtractor;
import com.qros.modules.analytics.dto.projection.MenuItemDemandProjection;
import com.qros.modules.analytics.service.AnalyticsLookupService;
import com.qros.modules.inventory.model.InventoryItem;
import com.qros.modules.inventory.model.RecipeItem;
import com.qros.modules.inventory.service.InventoryLookupService;
import com.qros.modules.menu.model.MenuItem;
import com.qros.modules.menu.service.MenuCatalogLookupService;
import com.qros.shared.exception.BusinessException;
import com.qros.shared.exception.ErrorCode;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Loads and normalizes inventory, recipe BOM, demand, and invoice-matching catalog context
 * for Inventory AI services through owning module lookup services.
 */
@Service
@RequiredArgsConstructor
public class InventoryAiContextProvider {

    private static final int MAX_CATALOG_ITEMS = 120;

    private final InventoryLookupService inventoryLookupService;
    private final AnalyticsLookupService analyticsLookupService;
    private final MenuCatalogLookupService menuCatalogLookupService;

    @Transactional(readOnly = true)
    public RestockContextData loadRestockContext(int forecastDays, String language, LocalDate today) {
        List<InventoryItem> activeItems = inventoryLookupService.findActiveInventoryItemsOrdered();
        if (activeItems.isEmpty()) {
            return new RestockContextData(true, null, "");
        }

        List<MenuItemDemandProjection> menuDemand = analyticsLookupService.menuItemDemandIncludingCombos(
                today.minusDays(RestockForecastCalculator.DEMAND_LOOKBACK_DAYS), today);
        List<RecipeItem> activeRecipes = inventoryLookupService.findAllActiveRecipesWithMenuAndInventory();

        ForecastEvaluation evaluation = RestockForecastCalculator.evaluateFromMenuDemand(
                activeItems, menuDemand, activeRecipes, forecastDays, language);
        String formattedContext = RestockForecastCalculator.buildContextString(forecastDays, evaluation);

        return new RestockContextData(false, evaluation, formattedContext);
    }

    @Transactional(readOnly = true)
    public RecipeContextData loadRecipeContext(AiRecipeAssistantRequest request) {
        MenuItem menuItem = menuCatalogLookupService
                .findMenuItemById(request.menuItemId())
                .orElseThrow(() -> new BusinessException(ErrorCode.MENU_ITEM_NOT_FOUND));

        BigDecimal sellingPrice = AiJsonExtractor.safeScale(menuItem.getPrice(), 2);
        List<InventoryItem> activeInventory = inventoryLookupService.findActiveInventoryItemsOrdered();
        Map<Long, InventoryItem> activeInventoryById = activeInventory.stream()
                .collect(Collectors.toMap(
                        InventoryItem::getId, Function.identity(), (left, right) -> left, LinkedHashMap::new));

        List<SuggestedRecipeLine> currentLines = resolveCurrentLines(request, activeInventoryById);
        FoodCostAnalysis currentAnalysis = RecipeFoodCostAnalyzer.computeFoodCostAnalysis(sellingPrice, currentLines);
        String formattedContext = RecipeFoodCostAnalyzer.buildRecipeContext(
                menuItem, sellingPrice, currentLines, currentAnalysis, activeInventory);

        return new RecipeContextData(
                menuItem,
                sellingPrice,
                activeInventory,
                activeInventoryById,
                currentLines,
                currentAnalysis,
                formattedContext);
    }

    @Transactional(readOnly = true)
    public InvoiceCatalogContextData loadInvoiceCatalogContext() {
        List<InventoryItem> activeItems = inventoryLookupService.findActiveInventoryItemsOrdered();
        Map<Long, InventoryItem> activeById = activeItems.stream()
                .collect(Collectors.toMap(
                        InventoryItem::getId, Function.identity(), (left, right) -> left, LinkedHashMap::new));
        String catalogContext = buildCatalogContext(activeItems);
        return new InvoiceCatalogContextData(activeItems, activeById, catalogContext);
    }

    private List<SuggestedRecipeLine> resolveCurrentLines(
            AiRecipeAssistantRequest request, Map<Long, InventoryItem> activeInventoryById) {
        if (request.currentItems() != null && !request.currentItems().isEmpty()) {
            return resolveDraftLines(request.currentItems(), activeInventoryById);
        }

        List<RecipeItem> savedRecipes = inventoryLookupService.findRecipesByMenuItemId(request.menuItemId());
        return savedRecipes.stream()
                .filter(r -> r.getInventoryItem() != null
                        && r.getQuantityRequired() != null
                        && r.getQuantityRequired().compareTo(BigDecimal.ZERO) > 0)
                .map(r -> RecipeFoodCostAnalyzer.toLine(
                        r.getInventoryItem(), r.getQuantityRequired().setScale(3, RoundingMode.HALF_UP), ""))
                .toList();
    }

    private List<SuggestedRecipeLine> resolveDraftLines(
            List<DraftRecipeLine> draftLines, Map<Long, InventoryItem> activeInventoryById) {
        List<Long> missingIds = draftLines.stream()
                .map(DraftRecipeLine::inventoryItemId)
                .filter(id -> id != null && !activeInventoryById.containsKey(id))
                .distinct()
                .toList();
        Map<Long, InventoryItem> combinedMap = new LinkedHashMap<>(activeInventoryById);
        if (!missingIds.isEmpty()) {
            inventoryLookupService
                    .findInventoryItemsByIds(missingIds)
                    .forEach(item -> combinedMap.putIfAbsent(item.getId(), item));
        }

        Map<Long, SuggestedRecipeLine> deduped = new LinkedHashMap<>();
        for (DraftRecipeLine line : draftLines) {
            if (line.inventoryItemId() == null
                    || line.quantityRequired() == null
                    || line.quantityRequired().compareTo(BigDecimal.ZERO) <= 0) {
                continue;
            }
            InventoryItem inv = combinedMap.get(line.inventoryItemId());
            if (inv != null) {
                BigDecimal qty = line.quantityRequired().setScale(3, RoundingMode.HALF_UP);
                deduped.putIfAbsent(inv.getId(), RecipeFoodCostAnalyzer.toLine(inv, qty, ""));
            }
        }
        return List.copyOf(deduped.values());
    }

    private static String buildCatalogContext(List<InventoryItem> activeItems) {
        if (activeItems.isEmpty()) {
            return "- NONE\n";
        }
        StringBuilder sb = new StringBuilder();
        activeItems.stream()
                .limit(MAX_CATALOG_ITEMS)
                .forEach(item -> sb.append("- id=")
                        .append(item.getId())
                        .append(" | name=")
                        .append(item.getName())
                        .append(" | unit=")
                        .append(item.getUnit())
                        .append(" | unitCost=")
                        .append(item.getUnitCost() != null ? item.getUnitCost() : BigDecimal.ZERO)
                        .append('\n'));
        return sb.toString();
    }

    public record RestockContextData(boolean empty, ForecastEvaluation evaluation, String formattedContext) {}

    public record RecipeContextData(
            MenuItem menuItem,
            BigDecimal sellingPrice,
            List<InventoryItem> activeInventory,
            Map<Long, InventoryItem> activeInventoryById,
            List<SuggestedRecipeLine> currentLines,
            FoodCostAnalysis currentAnalysis,
            String formattedContext) {}

    public record InvoiceCatalogContextData(
            List<InventoryItem> activeItems, Map<Long, InventoryItem> activeById, String formattedContext) {}
}

package com.qros.modules.ai.service;

import static com.qros.modules.ai.support.AiJsonExtractor.isEnglish;

import com.qros.modules.ai.support.NoteSafetyAnalyzer;
import com.qros.modules.ai.support.NoteSafetyAnalyzer.NoteSafetyResult;
import com.qros.modules.kitchen.dto.response.KitchenOrderResponse;
import com.qros.modules.kitchen.dto.response.KitchenOrderResponse.KitchenOrderItemResponse;
import com.qros.modules.kitchen.service.KitchenService;
import com.qros.modules.order.model.enums.OrderItemStatus;
import com.qros.modules.order.model.enums.OrderType;
import com.qros.modules.table.model.TableServiceRequest;
import com.qros.modules.table.model.enums.ServiceRequestReason;
import com.qros.modules.table.model.enums.ServiceRequestStatus;
import com.qros.modules.table.service.TableLookupService;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Loads active kitchen item notes and open table service request notes, runs deterministic
 * safety analysis, and formats prioritized note context for AI triage.
 */
@Service
@RequiredArgsConstructor
public class NoteTriageContextProvider {

    static final String SOURCE_KITCHEN_ITEM = "KITCHEN_ITEM";
    static final String SOURCE_SERVICE_REQUEST = "SERVICE_REQUEST";
    private static final int MAX_PROMPT_NOTES = 30;

    private final KitchenService kitchenService;
    private final TableLookupService tableLookupService;

    @Transactional(readOnly = true)
    public List<CandidateNote> collectCandidates(LocalDateTime now, String language) {
        List<CandidateNote> candidates = new ArrayList<>();

        List<KitchenOrderResponse> kitchenOrders = kitchenService.getKitchenOrders();
        if (kitchenOrders != null) {
            for (KitchenOrderResponse order : kitchenOrders) {
                if (order == null || order.orderItems() == null) {
                    continue;
                }
                String tableLabel = resolveOrderTableLabel(order, language);
                for (KitchenOrderItemResponse item : order.orderItems()) {
                    if (item == null
                            || item.id() == null
                            || (item.status() != OrderItemStatus.PENDING && item.status() != OrderItemStatus.COOKING)
                            || item.notes() == null
                            || item.notes().isBlank()) {
                        continue;
                    }
                    String itemName = resolveOrderItemName(item);
                    String rawNote = item.notes().trim();
                    long waitMinutes = computeWaitMinutes(item.createdAt(), now);
                    candidates.add(new CandidateNote(
                            SOURCE_KITCHEN_ITEM,
                            item.id(),
                            tableLabel,
                            itemName,
                            rawNote,
                            waitMinutes,
                            NoteSafetyAnalyzer.analyze(rawNote)));
                }
            }
        }

        List<TableServiceRequest> openRequests = tableLookupService.findServiceRequestsByStatuses(
                List.of(ServiceRequestStatus.PENDING, ServiceRequestStatus.CLAIMED), null, null);
        if (openRequests != null) {
            for (TableServiceRequest req : openRequests) {
                if (req == null
                        || req.getId() == null
                        || req.getNote() == null
                        || req.getNote().isBlank()) {
                    continue;
                }
                String tableLabel = req.getTable() != null && req.getTable().getTableNumber() != null
                        ? (isEnglish(language) ? "Table " : "Bàn ")
                                + req.getTable().getTableNumber()
                        : "-";
                String rawNote = req.getNote().trim();
                long waitMinutes = computeWaitMinutes(req.getCreatedAt(), now);
                candidates.add(new CandidateNote(
                        SOURCE_SERVICE_REQUEST,
                        req.getId(),
                        tableLabel,
                        formatReasonLabel(req.getReason(), language),
                        rawNote,
                        waitMinutes,
                        NoteSafetyAnalyzer.analyze(rawNote)));
            }
        }

        return candidates;
    }

    public PrioritizedNotesContext prepareNotesContext(List<CandidateNote> candidates) {
        List<CandidateNote> prioritizedCandidates = candidates.stream()
                .sorted(Comparator.<CandidateNote>comparingInt(c ->
                                NoteSafetyAnalyzer.rankRisk(c.deterministic().riskLevel()))
                        .reversed()
                        .thenComparing(Comparator.comparingLong(CandidateNote::waitMinutes)
                                .reversed())
                        .thenComparingLong(CandidateNote::sourceId))
                .limit(MAX_PROMPT_NOTES)
                .toList();

        return new PrioritizedNotesContext(prioritizedCandidates, buildNotesContext(prioritizedCandidates));
    }

    private static String buildNotesContext(List<CandidateNote> candidates) {
        StringBuilder sb = new StringBuilder();
        sb.append("ACTIVE_NOTES:\n");
        for (CandidateNote c : candidates) {
            NoteSafetyResult det = c.deterministic();
            sb.append("- sourceType=")
                    .append(c.sourceType())
                    .append(" | sourceId=")
                    .append(c.sourceId())
                    .append(" | table=")
                    .append(c.tableLabel())
                    .append(" | item=")
                    .append(c.itemName())
                    .append(" | waitMin=")
                    .append(c.waitMinutes())
                    .append(" | deterministicRisk=")
                    .append(det.riskLevel())
                    .append(" | detectedAllergens=")
                    .append(det.allergens())
                    .append(" | detectedUrgency=")
                    .append(det.urgencyFlags())
                    .append(" | detectedDietary=")
                    .append(det.dietaryFlags())
                    .append(" | rawNote=\"")
                    .append(c.rawNote().replace('"', '\''))
                    .append('"')
                    .append('\n');
        }
        return sb.toString();
    }

    private static String resolveOrderTableLabel(KitchenOrderResponse order, String language) {
        if (order.orderType() == OrderType.TAKEAWAY
                || order.table() == null
                || order.table().tableNumber() == null) {
            return isEnglish(language) ? "Takeaway" : "Mang về";
        }
        return (isEnglish(language) ? "Table " : "Bàn ") + order.table().tableNumber();
    }

    private static String resolveOrderItemName(KitchenOrderItemResponse item) {
        if (item.menuItem() != null && item.menuItem().name() != null) {
            return item.menuItem().name();
        }
        if (item.combo() != null && item.combo().name() != null) {
            return item.combo().name();
        }
        return "-";
    }

    private static String formatReasonLabel(ServiceRequestReason reason, String language) {
        if (reason == null) {
            return isEnglish(language) ? "Service request" : "Yêu cầu phục vụ";
        }
        if (isEnglish(language)) {
            return switch (reason) {
                case WATER_ICE -> "Water / Ice";
                case UTENSILS_NAPKINS -> "Utensils / Napkins";
                case CLEAN_TABLE -> "Clean table";
                case ORDER_ASSISTANCE -> "Order assistance";
                case REQUEST_BILL -> "Request bill";
                case OTHER -> "Other request";
            };
        }
        return switch (reason) {
            case WATER_ICE -> "Xin thêm nước / đá";
            case UTENSILS_NAPKINS -> "Xin bát đũa / khăn giấy";
            case CLEAN_TABLE -> "Dọn bàn";
            case ORDER_ASSISTANCE -> "Hỗ trợ gọi món";
            case REQUEST_BILL -> "Yêu cầu thanh toán";
            case OTHER -> "Yêu cầu khác";
        };
    }

    private static long computeWaitMinutes(LocalDateTime createdAt, LocalDateTime now) {
        if (createdAt == null) {
            return 0L;
        }
        return Math.max(0L, ChronoUnit.MINUTES.between(createdAt, now));
    }

    public record CandidateNote(
            String sourceType,
            Long sourceId,
            String tableLabel,
            String itemName,
            String rawNote,
            long waitMinutes,
            NoteSafetyResult deterministic) {

        public String key() {
            return sourceType + ":" + sourceId;
        }
    }

    public record PrioritizedNotesContext(List<CandidateNote> prioritizedCandidates, String formattedContext) {}
}

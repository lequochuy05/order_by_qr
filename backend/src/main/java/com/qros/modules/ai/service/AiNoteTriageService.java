package com.qros.modules.ai.service;

import static com.qros.modules.ai.support.AiJsonExtractor.isEnglish;
import static com.qros.modules.ai.support.AiJsonExtractor.normalizeLanguage;
import static com.qros.modules.ai.support.AiJsonExtractor.readText;
import static com.qros.modules.ai.support.AiJsonExtractor.truncate;

import com.qros.modules.ai.dto.request.AiChatRequest;
import com.qros.modules.ai.dto.request.AiNoteTriageRequest;
import com.qros.modules.ai.dto.response.AiNoteTriageResponse;
import com.qros.modules.ai.dto.response.AiNoteTriageResponse.TriagedNoteAlert;
import com.qros.modules.ai.gateway.AiChatGateway;
import com.qros.modules.ai.service.NoteTriageContextProvider.CandidateNote;
import com.qros.modules.ai.service.NoteTriageContextProvider.PrioritizedNotesContext;
import com.qros.modules.ai.support.AiJsonExtractor;
import com.qros.modules.ai.support.AiPromptBuilder;
import com.qros.modules.ai.support.NoteSafetyAnalyzer;
import com.qros.modules.ai.support.NoteSafetyAnalyzer.NoteSafetyResult;
import com.qros.modules.kitchen.service.KitchenService;
import com.qros.modules.table.service.TableLookupService;
import com.qros.shared.time.AppTime;
import io.micrometer.core.instrument.Counter;
import io.micrometer.core.instrument.MeterRegistry;
import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.HashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

@Slf4j
@Service
public class AiNoteTriageService {

    private static final String SOURCE_KITCHEN_ITEM = NoteTriageContextProvider.SOURCE_KITCHEN_ITEM;
    private static final String SOURCE_SERVICE_REQUEST = NoteTriageContextProvider.SOURCE_SERVICE_REQUEST;

    private final NoteTriageContextProvider noteTriageContextProvider;
    private final AiChatGateway aiChatGateway;
    private final AiPromptBuilder promptBuilder;
    private final ObjectMapper objectMapper;
    private final Counter aiRequestsCounter;

    @Autowired
    public AiNoteTriageService(
            NoteTriageContextProvider noteTriageContextProvider,
            AiChatGateway aiChatGateway,
            AiPromptBuilder promptBuilder,
            ObjectMapper objectMapper,
            MeterRegistry meterRegistry) {
        this.noteTriageContextProvider = noteTriageContextProvider;
        this.aiChatGateway = aiChatGateway;
        this.promptBuilder = promptBuilder;
        this.objectMapper = objectMapper;
        this.aiRequestsCounter = Counter.builder("ai.requests.total")
                .tag("feature", "note-triage")
                .description("AI customer allergy and urgent note triage requests")
                .register(meterRegistry);
    }

    public AiNoteTriageService(
            KitchenService kitchenService,
            TableLookupService tableLookupService,
            AiChatGateway aiChatGateway,
            AiPromptBuilder promptBuilder,
            ObjectMapper objectMapper,
            MeterRegistry meterRegistry) {
        this(
                new NoteTriageContextProvider(kitchenService, tableLookupService),
                aiChatGateway,
                promptBuilder,
                objectMapper,
                meterRegistry);
    }

    public AiNoteTriageResponse triage(AiNoteTriageRequest request) {
        return triage(request, null);
    }

    public AiNoteTriageResponse triage(AiNoteTriageRequest request, Runnable quotaCheck) {
        String language = normalizeLanguage(request != null ? request.language() : null);
        LocalDateTime now = AppTime.now();

        List<CandidateNote> candidates = noteTriageContextProvider.collectCandidates(now, language);
        if (candidates.isEmpty()) {
            String emptySummary = isEnglish(language)
                    ? "No active kitchen or service request notes currently need triage."
                    : "Hiện chưa có ghi chú bếp hoặc yêu cầu phục vụ nào cần phân loại.";
            return new AiNoteTriageResponse(language, emptySummary, 0, 0, List.of(), now, false);
        }

        if (quotaCheck != null) {
            quotaCheck.run();
        }

        PrioritizedNotesContext notesContext = noteTriageContextProvider.prepareNotesContext(candidates);
        List<CandidateNote> prioritizedCandidates = notesContext.prioritizedCandidates();
        // Keep untrusted customer notes out of system_instruction to mitigate indirect prompt injection.
        String systemPrompt = promptBuilder.buildNoteTriagePrompt("", language);
        String userPayload = promptBuilder.buildUntrustedNoteTriageUserMessage(notesContext.formattedContext());
        String rawReply = aiChatGateway.chat(new AiChatRequest(userPayload, List.of()), systemPrompt, "");
        aiRequestsCounter.increment();

        if (!AiJsonExtractor.isUsableModelOutput(rawReply)) {
            return buildDeterministicResponse(language, prioritizedCandidates, now);
        }

        AiNoteTriageResponse parsed = tryParseAiResponse(language, prioritizedCandidates, rawReply, now);
        return parsed != null ? parsed : buildDeterministicResponse(language, prioritizedCandidates, now);
    }

    private AiNoteTriageResponse tryParseAiResponse(
            String language, List<CandidateNote> candidates, String rawReply, LocalDateTime generatedAt) {
        String extracted = AiJsonExtractor.extractJsonObject(rawReply);
        if (extracted == null) {
            return null;
        }
        try {
            JsonNode root = objectMapper.readTree(extracted);
            String summary = readText(root.path("summary"), "");
            JsonNode triagedNode = root.path("triaged");
            if (!triagedNode.isArray()) {
                return null;
            }

            Map<String, AiTriagedPatch> patchesByKey = new HashMap<>();
            for (JsonNode entry : triagedNode) {
                String sourceType = readText(entry.path("sourceType"), "").toUpperCase(Locale.ROOT);
                long sourceId = entry.path("sourceId").asLong(-1L);
                if (sourceId <= 0
                        || (!SOURCE_KITCHEN_ITEM.equals(sourceType) && !SOURCE_SERVICE_REQUEST.equals(sourceType))) {
                    continue;
                }
                String aiRisk = NoteSafetyAnalyzer.normalizeRisk(readText(entry.path("riskLevel"), ""));
                List<String> extraAllergens = readUppercaseTags(entry.path("extraAllergens"));
                String instruction = truncate(readText(entry.path("actionInstruction"), ""), 180);
                patchesByKey.put(sourceType + ":" + sourceId, new AiTriagedPatch(aiRisk, extraAllergens, instruction));
            }

            if (summary.isBlank() && patchesByKey.isEmpty()) {
                return null;
            }

            List<TriagedNoteAlert> mergedAlerts = candidates.stream()
                    .map(c -> mergeCandidateWithAi(c, patchesByKey.get(c.key()), language))
                    .sorted(alertComparator())
                    .toList();

            int criticalCount = countByRisk(mergedAlerts, NoteSafetyAnalyzer.RISK_CRITICAL);
            int highCount = countByRisk(mergedAlerts, NoteSafetyAnalyzer.RISK_HIGH);
            String finalSummary = summary.isBlank()
                    ? buildFallbackSummary(language, criticalCount, highCount, mergedAlerts.size())
                    : summary;

            return new AiNoteTriageResponse(
                    language, finalSummary, criticalCount, highCount, mergedAlerts, generatedAt, true);
        } catch (Exception ex) {
            log.debug("Failed to parse AI note triage JSON payload: {}", ex.getMessage());
            return null;
        }
    }

    private TriagedNoteAlert mergeCandidateWithAi(CandidateNote candidate, AiTriagedPatch patch, String language) {
        NoteSafetyResult det = candidate.deterministic();
        Set<String> mergedAllergens = new LinkedHashSet<>(det.allergens());
        if (patch != null && patch.extraAllergens() != null) {
            mergedAllergens.addAll(patch.extraAllergens());
        }

        String finalRisk = det.riskLevel();
        if (patch != null) {
            finalRisk = NoteSafetyAnalyzer.maxRisk(finalRisk, patch.riskLevel());
        }
        // Any identified allergen automatically escalates final risk to CRITICAL and can never be downgraded
        if (!mergedAllergens.isEmpty()) {
            finalRisk = NoteSafetyAnalyzer.RISK_CRITICAL;
        }

        String instruction = patch != null && !patch.actionInstruction().isBlank()
                ? patch.actionInstruction()
                : buildDeterministicInstruction(
                        finalRisk,
                        List.copyOf(mergedAllergens),
                        det.urgencyFlags(),
                        det.dietaryFlags(),
                        candidate.rawNote(),
                        language);

        return new TriagedNoteAlert(
                candidate.sourceType(),
                candidate.sourceId(),
                candidate.tableLabel(),
                candidate.itemName(),
                candidate.rawNote(),
                finalRisk,
                List.copyOf(mergedAllergens),
                det.urgencyFlags(),
                det.dietaryFlags(),
                instruction,
                candidate.waitMinutes());
    }

    private AiNoteTriageResponse buildDeterministicResponse(
            String language, List<CandidateNote> candidates, LocalDateTime generatedAt) {
        List<TriagedNoteAlert> alerts = candidates.stream()
                .map(c -> mergeCandidateWithAi(c, null, language))
                .sorted(alertComparator())
                .toList();
        int criticalCount = countByRisk(alerts, NoteSafetyAnalyzer.RISK_CRITICAL);
        int highCount = countByRisk(alerts, NoteSafetyAnalyzer.RISK_HIGH);

        return new AiNoteTriageResponse(
                language,
                buildFallbackSummary(language, criticalCount, highCount, alerts.size()),
                criticalCount,
                highCount,
                alerts,
                generatedAt,
                false);
    }

    private static Comparator<TriagedNoteAlert> alertComparator() {
        return Comparator.<TriagedNoteAlert>comparingInt(a -> NoteSafetyAnalyzer.rankRisk(a.riskLevel()))
                .reversed()
                .thenComparing(
                        Comparator.comparingLong(TriagedNoteAlert::waitMinutes).reversed())
                .thenComparingLong(TriagedNoteAlert::sourceId);
    }

    private static int countByRisk(List<TriagedNoteAlert> alerts, String riskLevel) {
        return (int)
                alerts.stream().filter(a -> riskLevel.equals(a.riskLevel())).count();
    }

    private static String buildFallbackSummary(String language, int criticalCount, int highCount, int totalCount) {
        if (isEnglish(language)) {
            return "Triaged %d active note(s): %d allergy/critical alert(s) and %d high-priority request(s)."
                    .formatted(totalCount, criticalCount, highCount);
        }
        return "Đã phân loại %d ghi chú đang chờ: %d cảnh báo dị ứng/khẩn cấp và %d yêu cầu ưu tiên cao."
                .formatted(totalCount, criticalCount, highCount);
    }

    private static String buildDeterministicInstruction(
            String riskLevel,
            List<String> allergens,
            List<String> urgency,
            List<String> dietary,
            String rawNote,
            String language) {
        if (NoteSafetyAnalyzer.RISK_CRITICAL.equals(riskLevel)) {
            String allergenText = allergens.isEmpty() ? rawNote : String.join(", ", allergens);
            return isEnglish(language)
                    ? "Allergy protocol (%s): prepare with sanitized utensils and verify zero cross-contact."
                            .formatted(allergenText)
                    : "Cảnh báo dị ứng (%s): chế biến riêng bằng dụng cụ sạch, tránh nhiễm chéo tuyệt đối."
                            .formatted(allergenText);
        }
        if (NoteSafetyAnalyzer.RISK_HIGH.equals(riskLevel)) {
            return isEnglish(language)
                    ? "Prioritize immediately (%s): inspect note \"%s\" before firing next batch."
                            .formatted(String.join(", ", urgency), truncate(rawNote, 60))
                    : "Ưu tiên xử lý ngay (%s): kiểm tra ghi chú \"%s\" trước khi ra món."
                            .formatted(String.join(", ", urgency), truncate(rawNote, 60));
        }
        if (!dietary.isEmpty()) {
            return isEnglish(language)
                    ? "Follow customer dietary preference (%s).".formatted(String.join(", ", dietary))
                    : "Điều chỉnh gia vị/thành phần theo lưu ý (%s).".formatted(String.join(", ", dietary));
        }
        return isEnglish(language)
                ? "Acknowledge customer note: \"%s\".".formatted(truncate(rawNote, 80))
                : "Lưu ý phục vụ theo ghi chú khách: \"%s\".".formatted(truncate(rawNote, 80));
    }

    private static List<String> readUppercaseTags(JsonNode node) {
        if (node == null || !node.isArray()) {
            return List.of();
        }
        Set<String> tags = new LinkedHashSet<>();
        for (JsonNode child : node) {
            String value = child.asString("").trim().toUpperCase(Locale.ROOT);
            if (!value.isBlank() && !"NONE".equals(value) && !"UNKNOWN".equals(value)) {
                tags.add(value);
            }
        }
        return List.copyOf(tags);
    }

    private record AiTriagedPatch(String riskLevel, List<String> extraAllergens, String actionInstruction) {}
}

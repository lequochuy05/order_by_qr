package com.qros.modules.ai.service;

import com.qros.modules.ai.dto.request.AiChatRequest;
import com.qros.modules.ai.dto.request.AiMenuDescriptionRequest;
import com.qros.modules.ai.dto.response.AiMenuDescriptionResponse;
import com.qros.modules.ai.gateway.AiChatGateway;
import com.qros.modules.ai.service.MenuContextProvider.MenuDescriptionContext;
import com.qros.modules.ai.support.AiJsonExtractor;
import com.qros.modules.ai.support.AiPromptBuilder;
import com.qros.shared.exception.BusinessException;
import com.qros.shared.exception.ErrorCode;
import io.micrometer.core.instrument.Counter;
import io.micrometer.core.instrument.MeterRegistry;
import java.util.List;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

@Slf4j
@Service
public class AiMenuDescriptionService {

    private final MenuContextProvider menuContextProvider;
    private final AiChatGateway aiChatGateway;
    private final AiPromptBuilder promptBuilder;
    private final ObjectMapper objectMapper;
    private final Counter aiRequestsCounter;

    @Autowired
    public AiMenuDescriptionService(
            MenuContextProvider menuContextProvider,
            AiChatGateway aiChatGateway,
            AiPromptBuilder promptBuilder,
            ObjectMapper objectMapper,
            MeterRegistry meterRegistry) {
        this.menuContextProvider = menuContextProvider;
        this.aiChatGateway = aiChatGateway;
        this.promptBuilder = promptBuilder;
        this.objectMapper = objectMapper;
        this.aiRequestsCounter = Counter.builder("ai.requests.total")
                .tag("feature", "menu-description")
                .description("AI menu description generation requests")
                .register(meterRegistry);
    }

    public AiMenuDescriptionResponse generate(AiMenuDescriptionRequest request) {
        MenuDescriptionContext context = menuContextProvider.buildMenuDescriptionContext(request);

        String systemPrompt = promptBuilder.buildMenuDescriptionPrompt(
                context.itemName(), context.categoryName(), context.price(), context.ingredients());

        AiChatRequest chatRequest = new AiChatRequest("Tạo mô tả món ăn", null);
        String reply = aiChatGateway.chat(chatRequest, systemPrompt, "");

        aiRequestsCounter.increment();

        if (!AiJsonExtractor.isUsableModelOutput(reply)) {
            log.warn("AI description generation failed: {}", reply);
            throw new BusinessException(
                    ErrorCode.APP_ERROR, "AI không thể tạo mô tả ngay lúc này. Vui lòng thử lại sau.");
        }

        return parseResponse(reply);
    }

    private AiMenuDescriptionResponse parseResponse(String reply) {
        try {
            JsonNode root = AiJsonExtractor.parseJsonObject(objectMapper, reply);
            if (root == null) {
                log.warn("AI response is not JSON (missing braces): {}", reply);
                throw new BusinessException(
                        ErrorCode.APP_ERROR, "AI không thể tạo mô tả ngay lúc này. Vui lòng thử lại sau.");
            }

            List<String> tasteTags = AiJsonExtractor.readStringList(root.path("tasteTags"), 20);

            return new AiMenuDescriptionResponse(
                    root.path("shortDescription").asString(""),
                    root.path("engagingDescription").asString(""),
                    tasteTags);
        } catch (BusinessException e) {
            throw e;
        } catch (Exception e) {
            log.warn("Failed to parse AI description response: {}", e.getMessage());
            throw new BusinessException(
                    ErrorCode.APP_ERROR, "AI không thể tạo mô tả ngay lúc này. Vui lòng thử lại sau.");
        }
    }
}

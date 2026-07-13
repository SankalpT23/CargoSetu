package com.sankalp.CargoSetu.compliance.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.sankalp.CargoSetu.compliance.dto.ClassificationResult;
import com.sankalp.CargoSetu.compliance.entity.ITCHSClassification;
import com.sankalp.CargoSetu.compliance.repository.ITCHSClassificationRepository;
import com.sankalp.CargoSetu.shipment.entity.Shipment;
import com.sankalp.CargoSetu.shipment.enums.ShipmentStatus;
import com.sankalp.CargoSetu.shipment.repository.ShipmentRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.document.Document;
import org.springframework.ai.vectorstore.SearchRequest;
import org.springframework.ai.vectorstore.VectorStore;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class ITCHSClassifierService {

    private static final int TOP_K_CHUNKS = 6;

    private final ChatClient chatClient;
    private final VectorStore vectorStore;
    private final ShipmentRepository shipmentRepository;
    private final ITCHSClassificationRepository classificationRepository;
    private final ObjectMapper objectMapper;

    @Transactional
    public ITCHSClassification classify(UUID shipmentId) {
        Shipment shipment = shipmentRepository.findById(shipmentId)
                .orElseThrow(() -> new IllegalArgumentException("Shipment not found: " + shipmentId));

        // Retrieve the most relevant chunks of the ITC-HS schedule / DGFT policy
        // that we ingested earlier via PolicyIngestionService.
        List<Document> relevantChunks = vectorStore.similaritySearch(
                SearchRequest.builder().query(shipment.getProductDescription())
                        .topK(TOP_K_CHUNKS)
                        .filterExpression("documentType == 'ITC_HS_SCHEDULE' || documentType == 'DGFT_POLICY'")
                        .build()
        );

        String context = relevantChunks.stream()
                .map(Document::getText)
                .collect(Collectors.joining("\n---\n"));

        String systemPrompt = """
                You are a customs classification assistant for Indian exports. You classify products
                against India's ITC-HS (Indian Trade Classification - Harmonized System) schedule.

                Use ONLY the schedule excerpts provided in the context below to determine the correct
                8-digit ITC-HS code. If the context does not clearly support a confident classification,
                lower your confidenceScore accordingly rather than guessing.

                Respond with ONLY a raw JSON object, no markdown fences, no preamble, matching exactly
                this shape:
                {
                  "itcHsCode": "8-digit string",
                  "scheduleDescription": "the matched schedule line description",
                  "confidenceScore": 0.0 to 1.0,
                  "reasoning": "brief explanation citing which schedule clause matched",
                  "requiresLicense": true or false,
                  "licenseCategory": "Free | Restricted | SCOMET | null"
                }

                Context (ITC-HS schedule / DGFT policy excerpts):
                %s
                """.formatted(context);

        String userPrompt = "Classify this product: " + shipment.getProductDescription();

        String rawResponse = chatClient.prompt()
                .system(systemPrompt)
                .user(userPrompt)
                .call()
                .content();

        ClassificationResult result = parseResult(rawResponse);

        ITCHSClassification classification = classificationRepository.findByShipmentId(shipmentId)
                .orElseGet(ITCHSClassification::new);

        classification.setShipment(shipment);
        classification.setItcHsCode(result.itcHsCode());
        classification.setScheduleDescription(result.scheduleDescription());
        classification.setConfidenceScore(result.confidenceScore());
        classification.setReasoning(result.reasoning());
        classification.setRequiresLicense(result.requiresLicense());
        classification.setLicenseCategory(result.licenseCategory());

        ITCHSClassification saved = classificationRepository.save(classification);

        shipment.setStatus(ShipmentStatus.CLASSIFIED);
        shipmentRepository.save(shipment);

        log.info("Shipment {} classified as {} (confidence={})",
                shipment.getShipmentReference(), result.itcHsCode(), result.confidenceScore());

        return saved;
    }

    private ClassificationResult parseResult(String rawResponse) {
        // Defensive: models occasionally wrap JSON in ```json fences despite instructions.
        String cleaned = rawResponse.replaceAll("```json", "").replaceAll("```", "").trim();
        try {
            return objectMapper.readValue(cleaned, ClassificationResult.class);
        } catch (Exception e) {
            log.error("Failed to parse classifier response: {}", rawResponse, e);
            throw new IllegalStateException("AI classifier returned an unparseable response", e);
        }
    }
}

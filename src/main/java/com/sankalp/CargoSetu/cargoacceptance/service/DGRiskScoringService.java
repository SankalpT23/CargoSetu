package com.sankalp.CargoSetu.cargoacceptance.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.sankalp.CargoSetu.cargoacceptance.ai.DGRiskTools;
import com.sankalp.CargoSetu.cargoacceptance.entity.DGRiskAssessment;
import com.sankalp.CargoSetu.cargoacceptance.entity.DangerousGoodsInfo;
import com.sankalp.CargoSetu.cargoacceptance.enums.RiskLevel;
import com.sankalp.CargoSetu.cargoacceptance.repository.DGRiskAssessmentRepository;
import com.sankalp.CargoSetu.cargoacceptance.repository.DangerousGoodsInfoRepository;
import com.sankalp.CargoSetu.ledger.service.LedgerService;
import com.sankalp.CargoSetu.shipment.entity.Shipment;
import com.sankalp.CargoSetu.shipment.enums.ShipmentStatus;
import com.sankalp.CargoSetu.shipment.repository.ShipmentRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class DGRiskScoringService {

    private final ChatClient chatClient;
    private final DGRiskTools dgRiskTools;
    private final ShipmentRepository shipmentRepository;
    private final DangerousGoodsInfoRepository dangerousGoodsInfoRepository;
    private final DGRiskAssessmentRepository dgRiskAssessmentRepository;
    private final LedgerService ledgerService;
    private final ObjectMapper objectMapper;

    private record RiskScoringResult(
            String riskLevel,
            double riskScore,
            String identifiedGaps,
            String recommendedActions
    ) {}

    @Transactional
    public DGRiskAssessment assess(UUID shipmentId) {
        Shipment shipment = shipmentRepository.findById(shipmentId)
                .orElseThrow(() -> new IllegalArgumentException("Shipment not found: " + shipmentId));

        if (shipment.getStatus() != ShipmentStatus.COMPLIANCE_CLEARED) {
            throw new IllegalStateException("Compliance must be cleared before DG risk scoring can run for shipment: " + shipmentId);
        }

        DangerousGoodsInfo dgInfo = dangerousGoodsInfoRepository.findByShipmentId(shipmentId)
                .orElseThrow(() -> new IllegalStateException(
                        "No dangerous goods declaration on file for shipment: " + shipmentId));

        if (!Boolean.TRUE.equals(dgInfo.getIsDangerousGoods())) {
            throw new IllegalStateException("Shipment " + shipmentId + " is not declared as dangerous goods -- nothing to risk-score.");
        }

        String systemPrompt = """
                You are an IATA Dangerous Goods Regulations (DGR) compliance risk assessor for
                Indian air cargo exports. You have tools available to look up packing instructions
                and aircraft limitations -- use them before making your assessment, don't guess.

                Reason about: whether packaging/handling instructions on file are sufficient for
                this DG class and UN number, whether the route (origin/destination) and aircraft
                type present any limitation issues, and what specific gaps exist.

                Respond with ONLY a raw JSON object, no markdown fences, matching exactly:
                {
                  "riskLevel": "LOW | MEDIUM | HIGH | CRITICAL",
                  "riskScore": 0.0 to 100.0,
                  "identifiedGaps": "specific, concrete gaps -- not generic advice",
                  "recommendedActions": "specific next steps to reduce risk before acceptance"
                }
                """;

        String userPrompt = """
                Shipment: %s (%s -> %s)
                UN Number: %s
                DG Class: %s
                Packing Group: %s
                Handling instructions on file: %s
                """.formatted(
                shipment.getShipmentReference(),
                shipment.getOriginAirportCode(),
                shipment.getDestinationAirportCode(),
                dgInfo.getUnNumber(),
                dgInfo.getDgClass(),
                dgInfo.getPackingGroup(),
                dgInfo.getHandlingInstructions() != null ? dgInfo.getHandlingInstructions() : "none provided"
        );

        String rawResponse = chatClient.prompt()
                .system(systemPrompt)
                .user(userPrompt)
                .tools(dgRiskTools)
                .call()
                .content();

        RiskScoringResult result = parseResult(rawResponse);

        DGRiskAssessment assessment = DGRiskAssessment.builder()
                .shipment(shipment)
                .riskLevel(RiskLevel.valueOf(result.riskLevel()))
                .riskScore(result.riskScore())
                .identifiedGaps(result.identifiedGaps())
                .recommendedActions(result.recommendedActions())
                .build();

        DGRiskAssessment saved = dgRiskAssessmentRepository.save(assessment);

        // Ledger the risk assessment -- this is exactly the kind of decision
        // that should be tamper-evident for audit purposes later.
        ledgerService.appendEntry(shipmentId, "DG_RISK_ASSESSMENT", saved);

        log.info("DG risk assessment for {}: {} (score={})",
                shipment.getShipmentReference(), result.riskLevel(), result.riskScore());

        return saved;
    }

    private RiskScoringResult parseResult(String rawResponse) {
        String cleaned = rawResponse.replaceAll("```json", "").replaceAll("```", "").trim();
        try {
            return objectMapper.readValue(cleaned, RiskScoringResult.class);
        } catch (Exception e) {
            log.error("Failed to parse DG risk scoring response: {}", rawResponse, e);
            throw new IllegalStateException("AI risk scorer returned an unparseable response", e);
        }
    }
}

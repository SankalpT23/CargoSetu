package com.sankalp.CargoSetu.compliance.service;

import com.sankalp.CargoSetu.common.exception.ResourceNotFoundException;
import com.sankalp.CargoSetu.compliance.dto.ReviewComplianceCheckRequest;
import com.sankalp.CargoSetu.compliance.entity.ComplianceCheck;
import com.sankalp.CargoSetu.compliance.entity.ITCHSClassification;
import com.sankalp.CargoSetu.compliance.enums.ComplianceStatus;
import com.sankalp.CargoSetu.compliance.enums.RestrictionType;
import com.sankalp.CargoSetu.compliance.repository.ComplianceCheckRepository;
import com.sankalp.CargoSetu.compliance.repository.ITCHSClassificationRepository;
import com.sankalp.CargoSetu.ledger.service.LedgerService;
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

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class ComplianceCheckService {

    private final ShipmentRepository shipmentRepository;
    private final ITCHSClassificationRepository classificationRepository;
    private final ComplianceCheckRepository complianceCheckRepository;
    private final SanctionsScreeningService sanctionsScreeningService;
    private final ChatClient chatClient;
    private final VectorStore vectorStore;
    private final LedgerService ledgerService;

    @Transactional
    public List<ComplianceCheck> runAllChecks(UUID shipmentId) {
        Shipment shipment = shipmentRepository.findById(shipmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Shipment not found: " + shipmentId));

        ITCHSClassification classification = classificationRepository.findByShipmentId(shipmentId)
                .orElseThrow(() -> new IllegalStateException(
                        "Shipment must be classified before compliance checks can run: " + shipmentId));

        // Delete any existing checks to prevent duplicates if run multiple times
        List<ComplianceCheck> existingChecks = complianceCheckRepository.findByShipmentId(shipmentId);
        if (!existingChecks.isEmpty()) {
            complianceCheckRepository.deleteAll(existingChecks);
        }

        List<ComplianceCheck> results = new ArrayList<>();
        results.add(runDgftLicenseCheck(shipment, classification));
        results.add(runSanctionsCheck(shipment));
        results.add(runScometCheck(shipment, classification));
        results = complianceCheckRepository.saveAll(results);

        updateShipmentComplianceStatus(shipment, results);
        return results;
    }

    @Transactional
    public ComplianceCheck reviewManualCheck(UUID shipmentId, UUID checkId, ReviewComplianceCheckRequest request) {
        if (request.decision() != ComplianceStatus.PASSED && request.decision() != ComplianceStatus.FAILED) {
            throw new IllegalArgumentException("A manual review decision must be PASSED or FAILED.");
        }

        Shipment shipment = shipmentRepository.findById(shipmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Shipment not found: " + shipmentId));
        ComplianceCheck check = complianceCheckRepository.findById(checkId)
                .orElseThrow(() -> new ResourceNotFoundException("Compliance check not found: " + checkId));

        if (!check.getShipment().getId().equals(shipmentId)) {
            throw new IllegalArgumentException("Compliance check does not belong to shipment: " + shipmentId);
        }
        if (check.getStatus() != ComplianceStatus.MANUAL_REVIEW_REQUIRED) {
            throw new IllegalStateException("Only a MANUAL_REVIEW_REQUIRED check can be reviewed.");
        }

        check.setStatus(request.decision());
        check.setRemarks(request.remarks());
        check.setReviewedBy(request.reviewedBy());
        check.setReviewedAt(Instant.now());
        ComplianceCheck saved = complianceCheckRepository.save(check);

        ledgerService.appendEntry(shipmentId, "COMPLIANCE_MANUAL_REVIEW", saved);
        updateShipmentComplianceStatus(shipment, complianceCheckRepository.findByShipmentId(shipmentId));
        return saved;
    }

    private void updateShipmentComplianceStatus(Shipment shipment, List<ComplianceCheck> checks) {
        boolean anyFailed = checks.stream().anyMatch(c -> c.getStatus() == ComplianceStatus.FAILED);
        boolean anyManualReview = checks.stream().anyMatch(c -> c.getStatus() == ComplianceStatus.MANUAL_REVIEW_REQUIRED);

        if (anyFailed) {
            shipment.setStatus(ShipmentStatus.COMPLIANCE_BLOCKED);
        } else if (anyManualReview) {
            shipment.setStatus(ShipmentStatus.COMPLIANCE_IN_PROGRESS);
        } else {
            shipment.setStatus(ShipmentStatus.COMPLIANCE_CLEARED);
        }
        shipmentRepository.save(shipment);

        log.info("Compliance status for shipment {} is now {}", shipment.getShipmentReference(), shipment.getStatus());
    }

    private ComplianceCheck runDgftLicenseCheck(Shipment shipment, ITCHSClassification classification) {
        ComplianceStatus status = classification.getRequiresLicense()
                ? ComplianceStatus.MANUAL_REVIEW_REQUIRED : ComplianceStatus.PASSED;
        String remarks = classification.getRequiresLicense()
                ? "Product requires a " + classification.getLicenseCategory() + " license per ITC-HS classification -- confirm license is on file."
                : "No export license required per ITC-HS classification.";

        return ComplianceCheck.builder().shipment(shipment).checkType(RestrictionType.DGFT_LICENSE)
                .status(status).remarks(remarks).checkedBy("RULE_ENGINE").build();
    }

    private ComplianceCheck runSanctionsCheck(Shipment shipment) {
        boolean sanctioned = sanctionsScreeningService.isSanctioned(shipment.getConsignee().getCountry());
        return ComplianceCheck.builder().shipment(shipment).checkType(RestrictionType.SANCTIONS_LIST)
                .status(sanctioned ? ComplianceStatus.FAILED : ComplianceStatus.PASSED)
                .remarks(sanctioned ? "Consignee country '" + shipment.getConsignee().getCountry() + "' appears on the sanctioned-destination list."
                        : "Consignee country cleared against sanctions list.")
                .checkedBy("RULE_ENGINE").build();
    }

    private ComplianceCheck runScometCheck(Shipment shipment, ITCHSClassification classification) {
        List<Document> scometChunks = vectorStore.similaritySearch(SearchRequest.builder()
                .query(classification.getScheduleDescription()).topK(4)
                .filterExpression("documentType == 'DGFT_POLICY'").build());
        String context = scometChunks.stream().map(Document::getText).collect(Collectors.joining("\n---\n"));

        String systemPrompt = """
                You are a SCOMET (Special Chemicals, Organisms, Materials, Equipment and
                Technologies) compliance checker for Indian exports. Using ONLY the policy
                excerpts below, decide if the given product/ITC-HS code is SCOMET-controlled.

                Respond with ONLY one word on the first line: PASSED, FAILED, or MANUAL_REVIEW_REQUIRED.
                On the second line, give a one-sentence reason.

                Policy excerpts:
                %s
                """.formatted(context);
        String userPrompt = "ITC-HS code: %s. Description: %s"
                .formatted(classification.getItcHsCode(), classification.getScheduleDescription());
        String response = chatClient.prompt().system(systemPrompt).user(userPrompt).call().content();

        String[] lines = response.trim().split("\n", 2);
        ComplianceStatus status = parseStatus(lines[0].trim());
        String remarks = lines.length > 1 ? lines[1].trim() : "No additional reasoning provided.";
        return ComplianceCheck.builder().shipment(shipment).checkType(RestrictionType.SCOMET_CONTROLLED)
                .status(status).remarks(remarks).checkedBy("AI_ENGINE").build();
    }

    private ComplianceStatus parseStatus(String raw) {
        try {
            return ComplianceStatus.valueOf(raw.toUpperCase().replace(" ", "_"));
        } catch (IllegalArgumentException e) {
            log.warn("Unrecognized SCOMET check status from AI response: '{}', defaulting to MANUAL_REVIEW_REQUIRED", raw);
            return ComplianceStatus.MANUAL_REVIEW_REQUIRED;
        }
    }
}
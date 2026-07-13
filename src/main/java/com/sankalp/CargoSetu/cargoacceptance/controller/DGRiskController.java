package com.sankalp.CargoSetu.cargoacceptance.controller;

import com.sankalp.CargoSetu.cargoacceptance.entity.DGRiskAssessment;
import com.sankalp.CargoSetu.cargoacceptance.repository.DGRiskAssessmentRepository;
import com.sankalp.CargoSetu.cargoacceptance.service.DGRiskScoringService;
import com.sankalp.CargoSetu.common.exception.ResourceNotFoundException;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/shipments/{shipmentId}/dg-risk-assessment")
@RequiredArgsConstructor
@Tag(name = "DG Risk Scoring", description = "AI-powered dangerous goods risk assessment")
public class DGRiskController {

    private final DGRiskScoringService dgRiskScoringService;
    private final DGRiskAssessmentRepository dgRiskAssessmentRepository;

    @PostMapping
    @Operation(summary = "Run AI risk scoring for a shipment's declared dangerous goods")
    public ResponseEntity<DGRiskAssessment> assess(@PathVariable UUID shipmentId) {
        return ResponseEntity.ok(dgRiskScoringService.assess(shipmentId));
    }

    @GetMapping
    @Operation(summary = "Get the latest DG risk assessment for a shipment")
    public ResponseEntity<DGRiskAssessment> get(@PathVariable UUID shipmentId) {
        DGRiskAssessment assessment = dgRiskAssessmentRepository
                .findFirstByShipmentIdOrderByAssessedAtDesc(shipmentId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "No DG risk assessment found for shipment: " + shipmentId));
        return ResponseEntity.ok(assessment);
    }
}

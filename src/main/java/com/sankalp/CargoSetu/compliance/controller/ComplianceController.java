package com.sankalp.CargoSetu.compliance.controller;

import com.sankalp.CargoSetu.compliance.dto.ReviewComplianceCheckRequest;
import com.sankalp.CargoSetu.compliance.entity.ComplianceCheck;
import com.sankalp.CargoSetu.compliance.repository.ComplianceCheckRepository;
import com.sankalp.CargoSetu.compliance.service.ComplianceCheckService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/shipments/{shipmentId}/compliance-checks")
@RequiredArgsConstructor
@Tag(name = "Compliance", description = "DGFT license / SCOMET / sanctions checks")
public class ComplianceController {

    private final ComplianceCheckService complianceCheckService;
    private final ComplianceCheckRepository complianceCheckRepository;

    @PostMapping
    @Operation(summary = "Run all compliance checks for a shipment (requires classification to already exist)")
    public ResponseEntity<List<ComplianceCheck>> runChecks(@PathVariable UUID shipmentId) {
        return ResponseEntity.ok(complianceCheckService.runAllChecks(shipmentId));
    }

    @GetMapping
    @Operation(summary = "Get the compliance-check history for a shipment")
    public ResponseEntity<List<ComplianceCheck>> list(@PathVariable UUID shipmentId) {
        return ResponseEntity.ok(complianceCheckRepository.findByShipmentId(shipmentId));
    }

    @PatchMapping("/{checkId}/review")
    @Operation(summary = "Record a compliance officer's decision for a manual-review check")
    public ResponseEntity<ComplianceCheck> review(
            @PathVariable UUID shipmentId,
            @PathVariable UUID checkId,
            @Valid @RequestBody ReviewComplianceCheckRequest request) {
        return ResponseEntity.ok(complianceCheckService.reviewManualCheck(shipmentId, checkId, request));
    }
}
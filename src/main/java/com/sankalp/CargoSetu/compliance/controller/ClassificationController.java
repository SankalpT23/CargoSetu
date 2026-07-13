package com.sankalp.CargoSetu.compliance.controller;

import com.sankalp.CargoSetu.common.exception.ResourceNotFoundException;
import com.sankalp.CargoSetu.compliance.entity.ITCHSClassification;
import com.sankalp.CargoSetu.compliance.repository.ITCHSClassificationRepository;
import com.sankalp.CargoSetu.compliance.service.ITCHSClassifierService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/shipments/{shipmentId}/classification")
@RequiredArgsConstructor
@Tag(name = "Classification", description = "AI-powered ITC-HS classification")
public class ClassificationController {

    private final ITCHSClassifierService classifierService;
    private final ITCHSClassificationRepository classificationRepository;

    @PostMapping
    @Operation(summary = "Run AI classification for a shipment")
    public ResponseEntity<ITCHSClassification> classify(@PathVariable UUID shipmentId) {
        return ResponseEntity.ok(classifierService.classify(shipmentId));
    }

    @GetMapping
    @Operation(summary = "Get the current ITC-HS classification for a shipment")
    public ResponseEntity<ITCHSClassification> get(@PathVariable UUID shipmentId) {
        ITCHSClassification classification = classificationRepository.findByShipmentId(shipmentId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "No classification found for shipment: " + shipmentId));
        return ResponseEntity.ok(classification);
    }
}
package com.sankalp.CargoSetu.cargoacceptance.controller;

import com.sankalp.CargoSetu.cargoacceptance.entity.MilestoneEvent;
import com.sankalp.CargoSetu.cargoacceptance.enums.MilestoneCode;
import com.sankalp.CargoSetu.cargoacceptance.service.MilestoneEventService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/shipments/{shipmentId}/milestones")
@RequiredArgsConstructor
@Tag(name = "Milestones", description = "Cargo acceptance milestone events (DCC/DGV/RFC/EXC)")
public class MilestoneController {

    private final MilestoneEventService milestoneEventService;

    public record FireMilestoneRequest(MilestoneCode code, String triggeredBy, String exceptionReason) {}

    @PostMapping
    @Operation(summary = "Fire a milestone event for a shipment (publishes to Kafka + ledgers it)")
    public ResponseEntity<MilestoneEvent> fire(@PathVariable UUID shipmentId, @RequestBody FireMilestoneRequest request) {
        return ResponseEntity.ok(milestoneEventService.fire(
                shipmentId, request.code(), request.triggeredBy(), request.exceptionReason()));
    }

    @GetMapping
    @Operation(summary = "Get milestone history for a shipment")
    public ResponseEntity<List<MilestoneEvent>> history(@PathVariable UUID shipmentId) {
        return ResponseEntity.ok(milestoneEventService.history(shipmentId));
    }
}

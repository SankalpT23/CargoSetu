package com.sankalp.CargoSetu.shipment.controller;

import com.sankalp.CargoSetu.shipment.dto.CreateShipmentRequest;
import com.sankalp.CargoSetu.shipment.dto.ShipmentResponse;
import com.sankalp.CargoSetu.shipment.service.ShipmentService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.net.URI;
import java.util.UUID;

@RestController
@RequestMapping("/api/shipments")
@RequiredArgsConstructor
@Tag(name = "Shipments", description = "Core shipment lifecycle operations")
public class ShipmentController {

    private final ShipmentService shipmentService;

    @PostMapping
    @Operation(summary = "Create a new shipment (status starts as DRAFT)")
    public ResponseEntity<ShipmentResponse> create(@Valid @RequestBody CreateShipmentRequest request) {
        ShipmentResponse created = shipmentService.createShipment(request);
        return ResponseEntity.created(URI.create("/api/shipments/" + created.id())).body(created);
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get a shipment by ID")
    public ResponseEntity<ShipmentResponse> getById(@PathVariable UUID id) {
        return ResponseEntity.ok(shipmentService.getShipment(id));
    }

    @GetMapping
    @Operation(summary = "List shipments, paginated")
    public ResponseEntity<Page<ShipmentResponse>> list(Pageable pageable) {
        return ResponseEntity.ok(shipmentService.listShipments(pageable));
    }
}

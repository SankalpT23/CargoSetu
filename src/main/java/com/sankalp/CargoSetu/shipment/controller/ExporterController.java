package com.sankalp.CargoSetu.shipment.controller;

import com.sankalp.CargoSetu.shipment.dto.CreateExporterRequest;
import com.sankalp.CargoSetu.shipment.entity.Exporter;
import com.sankalp.CargoSetu.shipment.service.ExporterService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.net.URI;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/exporters")
@RequiredArgsConstructor
@Tag(name = "Exporters", description = "Exporter registration (one-time per company, reused across shipments)")
public class ExporterController {

    private final ExporterService exporterService;

    @PostMapping
    @Operation(summary = "Register a new exporter")
    public ResponseEntity<Exporter> create(@Valid @RequestBody CreateExporterRequest request) {
        Exporter created = exporterService.create(request);
        return ResponseEntity.created(URI.create("/api/exporters/" + created.getId())).body(created);
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get an exporter by ID")
    public ResponseEntity<Exporter> get(@PathVariable UUID id) {
        return ResponseEntity.ok(exporterService.get(id));
    }

    @GetMapping
    @Operation(summary = "List all registered exporters")
    public ResponseEntity<List<Exporter>> list() {
        return ResponseEntity.ok(exporterService.list());
    }
}

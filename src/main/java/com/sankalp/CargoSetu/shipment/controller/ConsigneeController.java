package com.sankalp.CargoSetu.shipment.controller;

import com.sankalp.CargoSetu.shipment.dto.CreateConsigneeRequest;
import com.sankalp.CargoSetu.shipment.entity.Consignee;
import com.sankalp.CargoSetu.shipment.service.ConsigneeService;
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
@RequestMapping("/api/consignees")
@RequiredArgsConstructor
@Tag(name = "Consignees", description = "Overseas buyer registration")
public class ConsigneeController {

    private final ConsigneeService consigneeService;

    @PostMapping
    @Operation(summary = "Register a new consignee (overseas buyer)")
    public ResponseEntity<Consignee> create(@Valid @RequestBody CreateConsigneeRequest request) {
        Consignee created = consigneeService.create(request);
        return ResponseEntity.created(URI.create("/api/consignees/" + created.getId())).body(created);
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get a consignee by ID")
    public ResponseEntity<Consignee> get(@PathVariable UUID id) {
        return ResponseEntity.ok(consigneeService.get(id));
    }

    @GetMapping
    @Operation(summary = "List all registered consignees")
    public ResponseEntity<List<Consignee>> list() {
        return ResponseEntity.ok(consigneeService.list());
    }
}

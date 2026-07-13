package com.sankalp.CargoSetu.cargoacceptance.controller;

import com.sankalp.CargoSetu.cargoacceptance.dto.DeclareDangerousGoodsRequest;
import com.sankalp.CargoSetu.cargoacceptance.entity.DangerousGoodsInfo;
import com.sankalp.CargoSetu.cargoacceptance.service.DangerousGoodsService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/shipments/{shipmentId}/dangerous-goods")
@RequiredArgsConstructor
@Tag(name = "Dangerous Goods", description = "Shipper's Declaration for Dangerous Goods (digital equivalent)")
public class DangerousGoodsController {

    private final DangerousGoodsService dangerousGoodsService;

    @PostMapping
    @Operation(summary = "Declare (or update) dangerous goods info for a shipment")
    public ResponseEntity<DangerousGoodsInfo> declare(
            @PathVariable UUID shipmentId,
            @Valid @RequestBody DeclareDangerousGoodsRequest request) {
        return ResponseEntity.ok(dangerousGoodsService.declare(shipmentId, request));
    }

    @GetMapping
    @Operation(summary = "Get the dangerous goods declaration for a shipment")
    public ResponseEntity<DangerousGoodsInfo> get(@PathVariable UUID shipmentId) {
        return ResponseEntity.ok(dangerousGoodsService.get(shipmentId));
    }
}

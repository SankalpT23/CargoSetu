package com.sankalp.CargoSetu.ledger.controller;

import com.sankalp.CargoSetu.ledger.dto.LedgerVerificationResult;
import com.sankalp.CargoSetu.ledger.entity.LedgerEntry;
import com.sankalp.CargoSetu.ledger.repository.LedgerEntryRepository;
import com.sankalp.CargoSetu.ledger.service.LedgerService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/ledger")
@RequiredArgsConstructor
@Tag(name = "Ledger", description = "Tamper-proof, hash-chained audit trail")
public class LedgerController {

    private final LedgerService ledgerService;
    private final LedgerEntryRepository ledgerEntryRepository;

    @GetMapping("/verify/{shipmentId}")
    @Operation(summary = "Verify the entire ledger chain for a shipment is intact")
    public ResponseEntity<LedgerVerificationResult> verify(@PathVariable UUID shipmentId) {
        return ResponseEntity.ok(ledgerService.verifyChain(shipmentId));
    }

    @GetMapping("/{shipmentId}")
    @Operation(summary = "Get raw ledger entries for a shipment (for inspection/demo)")
    public ResponseEntity<List<LedgerEntry>> getEntries(@PathVariable UUID shipmentId) {
        return ResponseEntity.ok(ledgerEntryRepository.findByShipmentIdOrderByCreatedAtAsc(shipmentId));
    }
}

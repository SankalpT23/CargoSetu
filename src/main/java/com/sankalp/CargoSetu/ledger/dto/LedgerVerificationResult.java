package com.sankalp.CargoSetu.ledger.dto;

import java.util.UUID;

public record LedgerVerificationResult(
        UUID shipmentId,
        boolean valid,
        int totalEntries,
        Integer firstBrokenEntryIndex,   // null if valid
        String message
) {}

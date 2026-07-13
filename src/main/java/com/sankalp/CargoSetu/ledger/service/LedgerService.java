package com.sankalp.CargoSetu.ledger.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.sankalp.CargoSetu.common.util.HashUtil;
import com.sankalp.CargoSetu.ledger.dto.LedgerVerificationResult;
import com.sankalp.CargoSetu.ledger.entity.LedgerEntry;
import com.sankalp.CargoSetu.ledger.repository.LedgerEntryRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

/**
 * Append-only, hash-chained ledger, scoped per shipment. Each shipment has its
 * own chain starting from HashUtil.GENESIS_HASH -- deliberately NOT one global
 * chain across all shipments, so verification/demo stays simple and scoped to
 * "prove this one shipment's history wasn't tampered with."
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class LedgerService {

    private final LedgerEntryRepository ledgerEntryRepository;
    private final ObjectMapper objectMapper;

    @Transactional
    public LedgerEntry appendEntry(UUID shipmentId, String entryType, Object recordToLedger) {
        String payload;
        try {
            payload = objectMapper.writeValueAsString(recordToLedger);
        } catch (Exception e) {
            throw new IllegalStateException("Failed to serialize ledger payload for shipment " + shipmentId, e);
        }

        List<LedgerEntry> existingChain = ledgerEntryRepository.findByShipmentIdOrderByCreatedAtAsc(shipmentId);
        String previousHash = existingChain.isEmpty()
                ? HashUtil.GENESIS_HASH
                : existingChain.get(existingChain.size() - 1).getCurrentHash();

        String currentHash = HashUtil.chainHash(previousHash, payload);

        LedgerEntry entry = LedgerEntry.builder()
                .shipmentId(shipmentId)
                .entryType(entryType)
                .payload(payload)
                .previousHash(previousHash)
                .currentHash(currentHash)
                .build();

        LedgerEntry saved = ledgerEntryRepository.save(entry);
        log.info("Ledgered {} entry for shipment {} (hash={})", entryType, shipmentId, currentHash.substring(0, 12) + "...");
        return saved;
    }

    /**
     * Walks the chain and recomputes every hash from scratch. If any entry's
     * payload or previousHash was altered after the fact, the recomputed hash
     * won't match the stored currentHash from that point forward -- this is
     * the actual tamper-evidence proof.
     */
    @Transactional(readOnly = true)
    public LedgerVerificationResult verifyChain(UUID shipmentId) {
        List<LedgerEntry> chain = ledgerEntryRepository.findByShipmentIdOrderByCreatedAtAsc(shipmentId);

        if (chain.isEmpty()) {
            return new LedgerVerificationResult(shipmentId, true, 0, null, "No ledger entries yet for this shipment.");
        }

        String expectedPreviousHash = HashUtil.GENESIS_HASH;

        for (int i = 0; i < chain.size(); i++) {
            LedgerEntry entry = chain.get(i);

            if (!entry.getPreviousHash().equals(expectedPreviousHash)) {
                return new LedgerVerificationResult(shipmentId, false, chain.size(), i,
                        "Chain broken at entry " + i + ": previousHash does not match prior entry's currentHash.");
            }

            String recomputedHash = HashUtil.chainHash(entry.getPreviousHash(), entry.getPayload());
            if (!recomputedHash.equals(entry.getCurrentHash())) {
                return new LedgerVerificationResult(shipmentId, false, chain.size(), i,
                        "Chain broken at entry " + i + ": stored payload/hash does not match recomputed hash -- data was altered.");
            }

            expectedPreviousHash = entry.getCurrentHash();
        }

        return new LedgerVerificationResult(shipmentId, true, chain.size(), null,
                "All " + chain.size() + " ledger entries verified intact.");
    }
}

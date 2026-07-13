package com.sankalp.CargoSetu.ledger.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "ledger_entries")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class LedgerEntry {
    @Id
    @GeneratedValue
    private UUID id;

    @Column(nullable = false)
    private UUID shipmentId;                  // loose reference, ledger is append-only & generic

    @Column(nullable = false)
    private String entryType;                  // e.g. "CLASSIFICATION", "DG_TEST_REPORT", "COMPLIANCE_CHECK"

    @Column(nullable = false, columnDefinition = "TEXT")
    private String payload;                     // JSON snapshot of the record being ledgered

    @Column(nullable = false)
    private String currentHash;                 // SHA-256(previousHash + payload)

    @Column(nullable = false)
    private String previousHash;                // hash of prior entry; "0" for genesis entry

    @Column(nullable = false, updatable = false)
    private Instant createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = Instant.now();
    }
}
package com.sankalp.CargoSetu.compliance.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "policy_documents")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class PolicyDocument {

    @Id
    @GeneratedValue
    private UUID id;

    @Column(nullable = false)
    private String fileName;

    @Column(nullable = false)
    private String documentType;     // ITC_HS_SCHEDULE, DGFT_POLICY, DGR_MANUAL

    @Column(nullable = false)
    private Integer totalChunks;

    @Column(nullable = false)
    private String ingestionStatus;   // PENDING, IN_PROGRESS, COMPLETED, FAILED

    private Instant ingestedAt;

    @Column(nullable = false, updatable = false)
    private Instant createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = Instant.now();
        if (ingestionStatus == null) ingestionStatus = "PENDING";
        if (totalChunks == null) totalChunks = 0;
    }
}
package com.sankalp.CargoSetu.compliance.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.sankalp.CargoSetu.shipment.entity.Shipment;
import jakarta.persistence.*;
import lombok.*;
import java.time.Instant;
import java.util.UUID;


@Entity
@Table(name = "itchs_classifications")
@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class ITCHSClassification {
    @Id
    @GeneratedValue
    private UUID id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "shipment_id", nullable = false, unique = true)
    @JsonIgnore
    private Shipment shipment;

    @Column(nullable = false, length = 8)
    private String itcHsCode;             // 8-digit ITC-HS code

    @Column(nullable = false)
    private String scheduleDescription;    // official schedule text matched

    @Column(nullable = false, columnDefinition = "NUMERIC(4,3)")
    private Double confidenceScore;        // 0.0–1.0, from AI classifier

    @Column(columnDefinition = "TEXT")
    private String reasoning;              // AI's cited reasoning/clause reference

    private Boolean requiresLicense;

    private String licenseCategory;        // e.g. "Restricted", "SCOMET", "Free"

    @Column(nullable = false, updatable = false)
    private Instant classifiedAt;

    @PrePersist
    protected void onCreate() {
        classifiedAt = Instant.now();
    }
}
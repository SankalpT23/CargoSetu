package com.sankalp.CargoSetu.cargoacceptance.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.sankalp.CargoSetu.cargoacceptance.enums.RiskLevel;
import com.sankalp.CargoSetu.shipment.entity.Shipment;
import jakarta.persistence.*;
import lombok.*;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "dg_risk_assessments")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class DGRiskAssessment {

    @Id
    @GeneratedValue
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "shipment_id")
    @JsonIgnore
    private Shipment shipment;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private RiskLevel riskLevel;

    @Column(nullable = false, columnDefinition = "NUMERIC(5,2)")
    private Double riskScore;                // 0.0–100.0

    @Column(columnDefinition = "TEXT")
    private String identifiedGaps;            // AI-generated, specific compliance gaps

    @Column(columnDefinition = "TEXT")
    private String recommendedActions;

    @Column(nullable = false, updatable = false)
    private Instant assessedAt;

    @PrePersist
    protected void onCreate() {
        assessedAt = Instant.now();
    }
}
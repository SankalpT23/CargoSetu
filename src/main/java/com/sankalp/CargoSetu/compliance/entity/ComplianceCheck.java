package com.sankalp.CargoSetu.compliance.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.sankalp.CargoSetu.compliance.enums.ComplianceStatus;
import com.sankalp.CargoSetu.compliance.enums.RestrictionType;
import com.sankalp.CargoSetu.shipment.entity.Shipment;
import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "compliance_checks")
@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class ComplianceCheck {

    @Id
    @GeneratedValue
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "shipment_id")
    @JsonIgnore
    private Shipment shipment;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private RestrictionType checkType;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ComplianceStatus status;

    @Column(columnDefinition = "TEXT")
    private String remarks;

    private String checkedBy;

    @Column(nullable = false, updatable = false)
    private Instant checkedAt;

    private String reviewedBy;

    private Instant reviewedAt;

    @PrePersist
    protected void onCreate() {
        checkedAt = Instant.now();
    }
}
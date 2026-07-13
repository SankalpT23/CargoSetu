package com.sankalp.CargoSetu.shipment.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.sankalp.CargoSetu.compliance.entity.ComplianceCheck;
import com.sankalp.CargoSetu.compliance.entity.ITCHSClassification;
import com.sankalp.CargoSetu.cargoacceptance.entity.DangerousGoodsInfo;
import com.sankalp.CargoSetu.cargoacceptance.entity.MilestoneEvent;
import com.sankalp.CargoSetu.shipment.enums.ShipmentStatus;
import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "shipments")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Shipment {
    @Id
    @GeneratedValue
    private UUID id;

    @Column(nullable = false, unique = true)
    private String shipmentReference;          // human-readable ref, e.g. SC-2026-000123

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "exporter_id")
    private Exporter exporter;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "consignee_id")
    private Consignee consignee;

    @Column(nullable = false)
    private String productDescription;

    @Column(nullable = false, columnDefinition = "NUMERIC(15,2)")
    private BigDecimal declaredValue;

    @Column(nullable = false, length = 3)
    private String currency;                    // ISO 4217, e.g. INR, USD

    @Column(nullable = false)
    private String originAirportCode;            // IATA code, e.g. BLR

    @Column(nullable = false)
    private String destinationAirportCode;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ShipmentStatus status;

    @OneToOne(mappedBy = "shipment", cascade = CascadeType.ALL)
    @JsonIgnoreProperties("shipment")
    private ITCHSClassification classification;

    @OneToMany(mappedBy = "shipment", cascade = CascadeType.ALL)
    @Builder.Default
    @JsonIgnoreProperties("shipment")
    private List<ComplianceCheck> complianceChecks = new ArrayList<>();

    @OneToOne(mappedBy = "shipment", cascade = CascadeType.ALL)
    @JsonIgnoreProperties("shipment")
    private DangerousGoodsInfo dangerousGoodsInfo;

    @OneToMany(mappedBy = "shipment", cascade = CascadeType.ALL)
    @Builder.Default
    @JsonIgnoreProperties("shipment")
    private List<MilestoneEvent> milestoneEvents = new ArrayList<>();

    @Column(nullable = false, updatable = false)
    private Instant createdAt;

    private Instant updatedAt;

    @PrePersist
    protected void onCreate() {
        createdAt = Instant.now();
        updatedAt = Instant.now();
        if (status == null) status = ShipmentStatus.DRAFT;
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = Instant.now();
    }
}

package com.sankalp.CargoSetu.cargoacceptance.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.sankalp.CargoSetu.cargoacceptance.enums.MilestoneCode;
import com.sankalp.CargoSetu.shipment.entity.Shipment;
import jakarta.persistence.*;
import lombok.*;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "milestone_events")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class MilestoneEvent {
    @Id
    @GeneratedValue
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "shipment_id")
    @JsonIgnore
    private Shipment shipment;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private MilestoneCode code;

    @Column(nullable = false)
    private String triggeredBy;               // persona: EXPORTER, AIRLINE_GHA, CUSTOMS, AI_ENGINE

    @Column(columnDefinition = "TEXT")
    private String exceptionReason;            // populated only when code == EXC

    @Column(nullable = false, updatable = false)
    private Instant occurredAt;

    @PrePersist
    protected void onCreate() {
        occurredAt = Instant.now();
    }
}
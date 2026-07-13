package com.sankalp.CargoSetu.cargoacceptance.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.sankalp.CargoSetu.cargoacceptance.enums.DGClass;
import com.sankalp.CargoSetu.shipment.entity.Shipment;
import jakarta.persistence.*;
import lombok.*;
import java.util.UUID;

@Entity
@Table(name = "dangerous_goods_info")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class DangerousGoodsInfo {

    @Id
    @GeneratedValue
    private UUID id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "shipment_id", nullable = false, unique = true)
    @JsonIgnore
    private Shipment shipment;

    @Column(nullable = false)
    private Boolean isDangerousGoods;

    @Enumerated(EnumType.STRING)
    private DGClass dgClass;                 // IATA DGR class 1–9, nullable if not DG

    private String unNumber;                  // UN identification number, if applicable

    private String packingGroup;

    @Column(columnDefinition = "TEXT")
    private String handlingInstructions;

    private String testReportReference;        // pointer to ledger entry proving authenticity
}
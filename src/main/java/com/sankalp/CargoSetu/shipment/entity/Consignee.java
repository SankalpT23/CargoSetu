package com.sankalp.CargoSetu.shipment.entity;

import jakarta.persistence.*;
import lombok.*;
import java.util.UUID;

@Entity
@Table(name = "consignees")
@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class Consignee {
    @Id
    @GeneratedValue
    private UUID id;

    @Column(nullable = false)
    private String companyName;

    @Column(nullable = false)
    private String country;

    private String address;

    private String contactEmail;

    private String contactPhone;
}
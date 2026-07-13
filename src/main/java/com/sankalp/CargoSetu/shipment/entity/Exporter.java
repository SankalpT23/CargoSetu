package com.sankalp.CargoSetu.shipment.entity;

import jakarta.persistence.*;
import lombok.*;

import java.util.UUID;

@Entity
@Table(name = "exporters")
@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class Exporter{

    @Id
    @GeneratedValue
    private UUID id;

    @Column(nullable = false)
    private String companyName;

    @Column(nullable = false, unique = true)
    private String iecCode;          // Importer-Exporter Code (DGFT-issued, mandatory in India)

    @Column(nullable = false)
    private String gstin;            // GST identification number

    private String address;

    private String contactEmail;

    private String contactPhone;
}
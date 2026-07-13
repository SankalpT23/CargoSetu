package com.sankalp.CargoSetu.shipment.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public record CreateExporterRequest(
        @NotBlank String companyName,
        @NotBlank String iecCode,
        @NotBlank String gstin,
        String address,
        @Email String contactEmail,
        String contactPhone
) {}

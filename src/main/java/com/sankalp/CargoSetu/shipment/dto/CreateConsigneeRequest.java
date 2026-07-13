package com.sankalp.CargoSetu.shipment.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public record CreateConsigneeRequest(
        @NotBlank String companyName,
        @NotBlank String country,
        String address,
        @Email String contactEmail,
        String contactPhone
) {}

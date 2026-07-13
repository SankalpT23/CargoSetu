package com.sankalp.CargoSetu.shipment.dto;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.util.UUID;

public record CreateShipmentRequest(

        @NotNull(message = "exporterId is required")
        UUID exporterId,

        @NotNull(message = "consigneeId is required")
        UUID consigneeId,

        @NotBlank(message = "productDescription is required")
        @Size(max = 2000)
        String productDescription,

        @NotNull
        @DecimalMin(value = "0.01", message = "declaredValue must be positive")
        BigDecimal declaredValue,

        @NotBlank
        @Size(min = 3, max = 3, message = "currency must be a 3-letter ISO code")
        String currency,

        @NotBlank
        @Size(min = 3, max = 3, message = "originAirportCode must be a 3-letter IATA code")
        String originAirportCode,

        @NotBlank
        @Size(min = 3, max = 3, message = "destinationAirportCode must be a 3-letter IATA code")
        String destinationAirportCode
) {}

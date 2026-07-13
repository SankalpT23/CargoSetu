package com.sankalp.CargoSetu.shipment.dto;

import com.sankalp.CargoSetu.shipment.enums.ShipmentStatus;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

public record ShipmentResponse(
        UUID id,
        String shipmentReference,
        String exporterName,
        String consigneeName,
        String productDescription,
        BigDecimal declaredValue,
        String currency,
        String originAirportCode,
        String destinationAirportCode,
        ShipmentStatus status,
        Instant createdAt,
        Instant updatedAt
) {}

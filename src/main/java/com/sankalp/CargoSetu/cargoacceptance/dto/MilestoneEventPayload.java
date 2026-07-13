package com.sankalp.CargoSetu.cargoacceptance.dto;

import com.sankalp.CargoSetu.cargoacceptance.enums.MilestoneCode;
import java.time.Instant;
import java.util.UUID;

/** What actually travels over Kafka -- deliberately flat and small. */
public record MilestoneEventPayload(
        UUID shipmentId,
        String shipmentReference,
        MilestoneCode code,
        String triggeredBy,
        String exceptionReason,
        Instant occurredAt
) {}

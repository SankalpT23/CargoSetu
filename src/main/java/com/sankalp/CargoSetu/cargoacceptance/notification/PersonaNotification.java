package com.sankalp.CargoSetu.cargoacceptance.notification;

import java.time.Instant;
import java.util.UUID;

/** What a persona's dashboard would poll/receive -- simulates a push notification. */
public record PersonaNotification(
        UUID shipmentId,
        String shipmentReference,
        String message,
        Instant receivedAt
) {}

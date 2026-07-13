package com.sankalp.CargoSetu.cargoacceptance.kafka;

import com.sankalp.CargoSetu.cargoacceptance.dto.MilestoneEventPayload;
import com.sankalp.CargoSetu.cargoacceptance.notification.NotificationStore;
import com.sankalp.CargoSetu.cargoacceptance.notification.PersonaNotification;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

import java.time.Instant;

import static com.sankalp.CargoSetu.common.config.KafkaConfig.MILESTONE_EVENTS_TOPIC;

@Component
@RequiredArgsConstructor
@Slf4j
public class ExporterNotificationConsumer {

    private final NotificationStore notificationStore;

    @KafkaListener(topics = MILESTONE_EVENTS_TOPIC, groupId = "exporter-notifications")
    public void onMilestoneEvent(MilestoneEventPayload event) {
        String message = "Shipment " + event.shipmentReference() + " reached milestone " + event.code()
                + (event.exceptionReason() != null ? " (" + event.exceptionReason() + ")" : "");

        notificationStore.add("EXPORTER", new PersonaNotification(
                event.shipmentId(), event.shipmentReference(), message, Instant.now()));

        log.info("[Exporter notified] {}", message);
    }
}

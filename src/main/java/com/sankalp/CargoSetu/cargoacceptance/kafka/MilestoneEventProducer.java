package com.sankalp.CargoSetu.cargoacceptance.kafka;

import com.sankalp.CargoSetu.cargoacceptance.dto.MilestoneEventPayload;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Component;

import static com.sankalp.CargoSetu.common.config.KafkaConfig.MILESTONE_EVENTS_TOPIC;

@Component
@RequiredArgsConstructor
@Slf4j
public class MilestoneEventProducer {

    private final KafkaTemplate<String, MilestoneEventPayload> kafkaTemplate;

    public void publish(MilestoneEventPayload payload) {
        // Keyed by shipmentId so all events for one shipment land on the same
        // partition, in order -- matters once you have multiple partitions.
        kafkaTemplate.send(MILESTONE_EVENTS_TOPIC, payload.shipmentId().toString(), payload)
                .whenComplete((result, ex) -> {
                    if (ex != null) {
                        log.error("Failed to publish milestone {} for shipment {}",
                                payload.code(), payload.shipmentId(), ex);
                    } else {
                        log.info("Published milestone {} for shipment {} to partition {}",
                                payload.code(), payload.shipmentId(),
                                result.getRecordMetadata().partition());
                    }
                });
    }
}

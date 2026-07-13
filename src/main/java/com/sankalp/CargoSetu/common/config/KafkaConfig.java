package com.sankalp.CargoSetu.common.config;

import org.apache.kafka.clients.admin.NewTopic;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.kafka.config.TopicBuilder;

@Configuration
public class KafkaConfig {

    public static final String MILESTONE_EVENTS_TOPIC = "cargo.milestone.events";

    @Bean
    public NewTopic milestoneEventsTopic() {
        return TopicBuilder.name(MILESTONE_EVENTS_TOPIC)
                .partitions(3)
                .replicas(1)   // single-broker local/dev setup; bump for a real cluster
                .build();
    }
}

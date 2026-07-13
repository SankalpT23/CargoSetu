package com.sankalp.CargoSetu.cargoacceptance.notification;

import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.Deque;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentLinkedDeque;

/**
 * In-memory notification inbox per persona, keyed by persona name
 * (EXPORTER / AIRLINE_GHA / CUSTOMS). Good enough to demo "all three personas
 * got notified in real time" without building a full push/WebSocket layer yet
 * -- a dashboard can just poll GET /api/notifications/{persona}.
 *
 * This is intentionally a bounded, in-memory demo inbox. Keeping every Kafka
 * event forever would both leak heap and make each notification request grow
 * without limit. Use a persistent store for a complete notification history.
 */
@Component
public class NotificationStore {

    private static final int MAX_NOTIFICATIONS_PER_PERSONA = 200;

    private final Map<String, Deque<PersonaNotification>> inbox = new ConcurrentHashMap<>();

    public void add(String persona, PersonaNotification notification) {
        Deque<PersonaNotification> notifications = inbox.computeIfAbsent(
                persona, k -> new ConcurrentLinkedDeque<>());
        notifications.addLast(notification);

        while (notifications.size() > MAX_NOTIFICATIONS_PER_PERSONA) {
            notifications.pollFirst();
        }
    }

    public List<PersonaNotification> getFor(String persona) {
        Deque<PersonaNotification> notifications = inbox.get(persona);
        return notifications == null ? List.of() : List.copyOf(new ArrayList<>(notifications));
    }
}
package com.sankalp.CargoSetu.cargoacceptance.controller;

import com.sankalp.CargoSetu.cargoacceptance.notification.NotificationStore;
import com.sankalp.CargoSetu.cargoacceptance.notification.PersonaNotification;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/notifications")
@RequiredArgsConstructor
@Tag(name = "Notifications", description = "Per-persona notification inbox (demo of real-time sync)")
public class NotificationController {

    private final NotificationStore notificationStore;

    @GetMapping("/{persona}")
    @Operation(summary = "Get notifications for a persona: EXPORTER, AIRLINE_GHA, or CUSTOMS")
    public ResponseEntity<List<PersonaNotification>> getFor(@PathVariable String persona) {
        return ResponseEntity.ok(notificationStore.getFor(persona.toUpperCase()));
    }
}

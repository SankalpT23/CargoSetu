package com.sankalp.CargoSetu.cargoacceptance.service;

import com.sankalp.CargoSetu.cargoacceptance.dto.MilestoneEventPayload;
import com.sankalp.CargoSetu.cargoacceptance.entity.MilestoneEvent;
import com.sankalp.CargoSetu.cargoacceptance.enums.MilestoneCode;
import com.sankalp.CargoSetu.cargoacceptance.kafka.MilestoneEventProducer;
import com.sankalp.CargoSetu.cargoacceptance.repository.MilestoneEventRepository;
import com.sankalp.CargoSetu.ledger.service.LedgerService;
import com.sankalp.CargoSetu.shipment.entity.Shipment;
import com.sankalp.CargoSetu.shipment.enums.ShipmentStatus;
import com.sankalp.CargoSetu.shipment.repository.ShipmentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class MilestoneEventService {

    private final ShipmentRepository shipmentRepository;
    private final MilestoneEventRepository milestoneEventRepository;
    private final MilestoneEventProducer milestoneEventProducer;
    private final LedgerService ledgerService;

    @Transactional
    public MilestoneEvent fire(UUID shipmentId, MilestoneCode code, String triggeredBy, String exceptionReason) {
        Shipment shipment = shipmentRepository.findById(shipmentId)
                .orElseThrow(() -> new IllegalArgumentException("Shipment not found: " + shipmentId));

        if (code != MilestoneCode.EXC
                && shipment.getStatus() != ShipmentStatus.COMPLIANCE_CLEARED
                && shipment.getStatus() != ShipmentStatus.ACCEPTANCE_IN_PROGRESS) {
            throw new IllegalStateException("Compliance must be cleared before recording " + code + " for shipment: " + shipmentId);
        }

        MilestoneEvent event = MilestoneEvent.builder()
                .shipment(shipment)
                .code(code)
                .triggeredBy(triggeredBy)
                .exceptionReason(exceptionReason)
                .build();

        MilestoneEvent saved = milestoneEventRepository.save(event);

        // Update shipment status based on milestone
        switch (code) {
            case RFC -> shipment.setStatus(ShipmentStatus.READY_FOR_CARRIAGE);
            case EXC -> shipment.setStatus(ShipmentStatus.ACCEPTANCE_BLOCKED);
            case DCC, DGV -> {
                if (shipment.getStatus() != ShipmentStatus.ACCEPTANCE_BLOCKED) {
                    shipment.setStatus(ShipmentStatus.ACCEPTANCE_IN_PROGRESS);
                }
            }
        }
        shipmentRepository.save(shipment);

        // Ledger this milestone before broadcasting -- see Part 2 below
        ledgerService.appendEntry(shipmentId, "MILESTONE", saved);

        milestoneEventProducer.publish(new MilestoneEventPayload(
                shipment.getId(), shipment.getShipmentReference(), code, triggeredBy, exceptionReason, saved.getOccurredAt()));

        return saved;
    }

    public List<MilestoneEvent> history(UUID shipmentId) {
        return milestoneEventRepository.findByShipmentIdOrderByOccurredAtAsc(shipmentId);
    }
}

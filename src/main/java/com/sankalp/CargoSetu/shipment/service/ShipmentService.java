package com.sankalp.CargoSetu.shipment.service;

import com.sankalp.CargoSetu.common.exception.ResourceNotFoundException;
import com.sankalp.CargoSetu.shipment.dto.CreateShipmentRequest;
import com.sankalp.CargoSetu.shipment.dto.ShipmentResponse;
import com.sankalp.CargoSetu.shipment.entity.Consignee;
import com.sankalp.CargoSetu.shipment.entity.Exporter;
import com.sankalp.CargoSetu.shipment.entity.Shipment;
import com.sankalp.CargoSetu.shipment.repository.ConsigneeRepository;
import com.sankalp.CargoSetu.shipment.repository.ExporterRepository;
import com.sankalp.CargoSetu.shipment.repository.ShipmentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Year;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ShipmentService {

    private final ShipmentRepository shipmentRepository;
    private final ExporterRepository exporterRepository;
    private final ConsigneeRepository consigneeRepository;

    @Transactional
    public ShipmentResponse createShipment(CreateShipmentRequest request) {
        Exporter exporter = exporterRepository.findById(request.exporterId())
                .orElseThrow(() -> new ResourceNotFoundException("Exporter not found: " + request.exporterId()));

        Consignee consignee = consigneeRepository.findById(request.consigneeId())
                .orElseThrow(() -> new ResourceNotFoundException("Consignee not found: " + request.consigneeId()));

        Shipment shipment = Shipment.builder()
                .shipmentReference(generateShipmentReference())
                .exporter(exporter)
                .consignee(consignee)
                .productDescription(request.productDescription())
                .declaredValue(request.declaredValue())
                .currency(request.currency().toUpperCase())
                .originAirportCode(request.originAirportCode().toUpperCase())
                .destinationAirportCode(request.destinationAirportCode().toUpperCase())
                .build();

        Shipment saved = shipmentRepository.save(shipment);
        return toResponse(saved);
    }

    @Transactional(readOnly = true)
    public ShipmentResponse getShipment(UUID id) {
        return toResponse(findShipmentOrThrow(id));
    }

    @Transactional(readOnly = true)
    public Page<ShipmentResponse> listShipments(Pageable pageable) {
        return shipmentRepository.findAll(pageable).map(this::toResponse);
    }

    /**
     * Package-private so other services in this bounded context (classifier,
     * compliance, cargo acceptance) can load the full entity, not just the DTO.
     */
    Shipment findShipmentOrThrow(UUID id) {
        return shipmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Shipment not found: " + id));
    }

    /**
     * Format: SC-<year>-<zero-padded sequence>, e.g. SC-2026-000123.
     * Sequence is scoped per year by counting existing refs with that year's prefix --
     * fine for demo/portfolio scale; swap for a DB sequence if this ever needs to
     * handle concurrent writes at real volume.
     */
    private String generateShipmentReference() {
        String yearPrefix = "SC-" + Year.now().getValue() + "-";
        long countThisYear = shipmentRepository.countByShipmentReferenceStartingWith(yearPrefix);
        return yearPrefix + String.format("%06d", countThisYear + 1);
    }

    private ShipmentResponse toResponse(Shipment s) {
        return new ShipmentResponse(
                s.getId(),
                s.getShipmentReference(),
                s.getExporter().getCompanyName(),
                s.getConsignee().getCompanyName(),
                s.getProductDescription(),
                s.getDeclaredValue(),
                s.getCurrency(),
                s.getOriginAirportCode(),
                s.getDestinationAirportCode(),
                s.getStatus(),
                s.getCreatedAt(),
                s.getUpdatedAt()
        );
    }
}
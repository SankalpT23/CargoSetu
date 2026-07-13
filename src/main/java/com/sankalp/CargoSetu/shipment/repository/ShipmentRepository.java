package com.sankalp.CargoSetu.shipment.repository;

import com.sankalp.CargoSetu.shipment.entity.Shipment;
import com.sankalp.CargoSetu.shipment.enums.ShipmentStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;
import java.util.UUID;

public interface ShipmentRepository extends JpaRepository<Shipment, UUID> {
    Optional<Shipment> findByShipmentReference(String shipmentReference);
    Page<Shipment> findByStatus(ShipmentStatus status, Pageable pageable);
    long countByShipmentReferenceStartingWith(String prefix);
}

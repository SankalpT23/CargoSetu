package com.sankalp.CargoSetu.compliance.repository;

import com.sankalp.CargoSetu.compliance.entity.ITCHSClassification;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;
import java.util.UUID;

public interface ITCHSClassificationRepository extends JpaRepository<ITCHSClassification, UUID> {
    Optional<ITCHSClassification> findByShipmentId(UUID shipmentId);
}

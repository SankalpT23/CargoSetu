package com.sankalp.CargoSetu.cargoacceptance.repository;

import com.sankalp.CargoSetu.cargoacceptance.entity.DGRiskAssessment;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;
import java.util.UUID;

public interface DGRiskAssessmentRepository extends JpaRepository<DGRiskAssessment, UUID> {
    Optional<DGRiskAssessment> findFirstByShipmentIdOrderByAssessedAtDesc(UUID shipmentId);
}

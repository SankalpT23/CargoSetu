package com.sankalp.CargoSetu.compliance.repository;

import com.sankalp.CargoSetu.compliance.entity.ComplianceCheck;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.UUID;

public interface ComplianceCheckRepository extends JpaRepository<ComplianceCheck, UUID> {
    List<ComplianceCheck> findByShipmentId(UUID shipmentId);
}

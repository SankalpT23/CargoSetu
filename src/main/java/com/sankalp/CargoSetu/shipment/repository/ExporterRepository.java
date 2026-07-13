package com.sankalp.CargoSetu.shipment.repository;

import com.sankalp.CargoSetu.shipment.entity.Exporter;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;
import java.util.UUID;

public interface ExporterRepository extends JpaRepository<Exporter, UUID> {
    Optional<Exporter> findByIecCode(String iecCode);
}
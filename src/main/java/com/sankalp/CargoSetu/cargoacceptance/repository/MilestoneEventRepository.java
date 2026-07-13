package com.sankalp.CargoSetu.cargoacceptance.repository;

import com.sankalp.CargoSetu.cargoacceptance.entity.MilestoneEvent;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.UUID;

public interface MilestoneEventRepository extends JpaRepository<MilestoneEvent, UUID> {
    List<MilestoneEvent> findByShipmentIdOrderByOccurredAtAsc(UUID shipmentId);
}

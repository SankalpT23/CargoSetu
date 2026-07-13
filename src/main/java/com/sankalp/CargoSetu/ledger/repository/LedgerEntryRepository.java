package com.sankalp.CargoSetu.ledger.repository;

import com.sankalp.CargoSetu.ledger.entity.LedgerEntry;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.UUID;

public interface LedgerEntryRepository extends JpaRepository<LedgerEntry, UUID> {
    List<LedgerEntry> findByShipmentIdOrderByCreatedAtAsc(UUID shipmentId);
}

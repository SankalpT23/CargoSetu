package com.sankalp.CargoSetu.shipment.repository;

import com.sankalp.CargoSetu.shipment.entity.Consignee;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.UUID;

public interface ConsigneeRepository extends JpaRepository<Consignee, UUID> {
}

package com.sankalp.CargoSetu.cargoacceptance.repository;

import com.sankalp.CargoSetu.cargoacceptance.entity.DangerousGoodsInfo;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;
import java.util.UUID;

public interface DangerousGoodsInfoRepository extends JpaRepository<DangerousGoodsInfo, UUID> {
    Optional<DangerousGoodsInfo> findByShipmentId(UUID shipmentId);
}

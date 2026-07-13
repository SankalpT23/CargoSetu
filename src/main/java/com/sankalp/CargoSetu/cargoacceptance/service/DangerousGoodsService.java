package com.sankalp.CargoSetu.cargoacceptance.service;

import com.sankalp.CargoSetu.cargoacceptance.dto.DeclareDangerousGoodsRequest;
import com.sankalp.CargoSetu.cargoacceptance.entity.DangerousGoodsInfo;
import com.sankalp.CargoSetu.cargoacceptance.repository.DangerousGoodsInfoRepository;
import com.sankalp.CargoSetu.common.exception.ResourceNotFoundException;
import com.sankalp.CargoSetu.ledger.service.LedgerService;
import com.sankalp.CargoSetu.shipment.entity.Shipment;
import com.sankalp.CargoSetu.shipment.repository.ShipmentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
@RequiredArgsConstructor
public class DangerousGoodsService {

    private final ShipmentRepository shipmentRepository;
    private final DangerousGoodsInfoRepository dangerousGoodsInfoRepository;
    private final LedgerService ledgerService;

    @Transactional
    public DangerousGoodsInfo declare(UUID shipmentId, DeclareDangerousGoodsRequest request) {
        Shipment shipment = shipmentRepository.findById(shipmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Shipment not found: " + shipmentId));

        if (Boolean.TRUE.equals(request.isDangerousGoods())) {
            if (request.dgClass() == null || request.unNumber() == null || request.unNumber().isBlank()) {
                throw new IllegalArgumentException(
                        "dgClass and unNumber are required when isDangerousGoods is true");
            }
        }

        DangerousGoodsInfo info = dangerousGoodsInfoRepository.findByShipmentId(shipmentId)
                .orElseGet(DangerousGoodsInfo::new);

        info.setShipment(shipment);
        info.setIsDangerousGoods(request.isDangerousGoods());
        info.setDgClass(request.dgClass());
        info.setUnNumber(request.unNumber());
        info.setPackingGroup(request.packingGroup());
        info.setHandlingInstructions(request.handlingInstructions());
        info.setTestReportReference(request.testReportReference());

        DangerousGoodsInfo saved = dangerousGoodsInfoRepository.save(info);

        // This is exactly the "test reports are hard to authenticate" problem
        // from the original reference doc -- ledger the declaration itself so
        // it can never be silently altered after acceptance staff review it.
        ledgerService.appendEntry(shipmentId, "DG_TEST_REPORT", saved);

        return saved;
    }

    @Transactional(readOnly = true)
    public DangerousGoodsInfo get(UUID shipmentId) {
        return dangerousGoodsInfoRepository.findByShipmentId(shipmentId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "No dangerous goods declaration on file for shipment: " + shipmentId));
    }
}

package com.sankalp.CargoSetu.shipment.service;

import com.sankalp.CargoSetu.common.exception.ResourceNotFoundException;
import com.sankalp.CargoSetu.shipment.dto.CreateConsigneeRequest;
import com.sankalp.CargoSetu.shipment.entity.Consignee;
import com.sankalp.CargoSetu.shipment.repository.ConsigneeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ConsigneeService {

    private final ConsigneeRepository consigneeRepository;

    @Transactional
    public Consignee create(CreateConsigneeRequest request) {
        Consignee consignee = Consignee.builder()
                .companyName(request.companyName())
                .country(request.country())
                .address(request.address())
                .contactEmail(request.contactEmail())
                .contactPhone(request.contactPhone())
                .build();

        return consigneeRepository.save(consignee);
    }

    @Transactional(readOnly = true)
    public Consignee get(UUID id) {
        return consigneeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Consignee not found: " + id));
    }

    @Transactional(readOnly = true)
    public List<Consignee> list() {
        return consigneeRepository.findAll();
    }
}

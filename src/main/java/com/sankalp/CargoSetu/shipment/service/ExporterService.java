package com.sankalp.CargoSetu.shipment.service;

import com.sankalp.CargoSetu.common.exception.ResourceNotFoundException;
import com.sankalp.CargoSetu.shipment.dto.CreateExporterRequest;
import com.sankalp.CargoSetu.shipment.entity.Exporter;
import com.sankalp.CargoSetu.shipment.repository.ExporterRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ExporterService {

    private final ExporterRepository exporterRepository;

    @Transactional
    public Exporter create(CreateExporterRequest request) {
        exporterRepository.findByIecCode(request.iecCode()).ifPresent(e -> {
            throw new IllegalArgumentException("Exporter with IEC code " + request.iecCode() + " already exists");
        });

        Exporter exporter = Exporter.builder()
                .companyName(request.companyName())
                .iecCode(request.iecCode())
                .gstin(request.gstin())
                .address(request.address())
                .contactEmail(request.contactEmail())
                .contactPhone(request.contactPhone())
                .build();

        return exporterRepository.save(exporter);
    }

    @Transactional(readOnly = true)
    public Exporter get(UUID id) {
        return exporterRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Exporter not found: " + id));
    }

    @Transactional(readOnly = true)
    public List<Exporter> list() {
        return exporterRepository.findAll();
    }
}

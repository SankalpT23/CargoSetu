package com.sankalp.CargoSetu.compliance.repository;

import com.sankalp.CargoSetu.compliance.entity.PolicyDocument;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface PolicyDocumentRepository extends JpaRepository<PolicyDocument, UUID> {
    Optional<PolicyDocument> findByFileName(String fileName);
}

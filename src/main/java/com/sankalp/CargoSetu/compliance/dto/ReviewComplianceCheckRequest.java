package com.sankalp.CargoSetu.compliance.dto;

import com.sankalp.CargoSetu.compliance.enums.ComplianceStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record ReviewComplianceCheckRequest(
        @NotNull ComplianceStatus decision,
        @NotBlank String remarks,
        @NotBlank String reviewedBy
) {}
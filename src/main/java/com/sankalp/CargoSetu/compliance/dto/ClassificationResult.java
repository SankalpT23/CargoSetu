package com.sankalp.CargoSetu.compliance.dto;

/**
 * Shape the AI is asked to return as JSON. Field names deliberately match
 * this record exactly so Jackson can deserialize the model's response directly.
 */
public record ClassificationResult(
        String itcHsCode,
        String scheduleDescription,
        double confidenceScore,
        String reasoning,
        boolean requiresLicense,
        String licenseCategory
) {}

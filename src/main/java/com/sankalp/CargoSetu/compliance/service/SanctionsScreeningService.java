package com.sankalp.CargoSetu.compliance.service;

import org.springframework.stereotype.Service;

import java.util.Set;

/**
 * Rule-based, not AI-assisted -- sanctions screening is a lookup against a fixed
 * list, not a judgment call, so there's no reasoning for an LLM to add here.
 * For a demo/portfolio build this is a small mocked set; swap for a real feed
 * (e.g. UN Security Council Consolidated List) if this ever goes further.
 */
@Service
public class SanctionsScreeningService {

    private static final Set<String> SANCTIONED_COUNTRIES = Set.of(
            "NORTH KOREA", "IRAN", "SYRIA"
            // extend as needed -- kept deliberately short and clearly mocked
    );

    public boolean isSanctioned(String consigneeCountry) {
        if (consigneeCountry == null) return false;
        return SANCTIONED_COUNTRIES.contains(consigneeCountry.trim().toUpperCase());
    }
}

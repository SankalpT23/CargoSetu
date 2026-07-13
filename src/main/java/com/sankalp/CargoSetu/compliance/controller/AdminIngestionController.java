package com.sankalp.CargoSetu.compliance.controller;

import com.sankalp.CargoSetu.compliance.entity.PolicyDocument;
import com.sankalp.CargoSetu.compliance.service.PolicyIngestionService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/policy-documents")
@RequiredArgsConstructor
@Tag(name = "Admin - Ingestion", description = "One-time/occasional policy document ingestion into the RAG vector store")
public class AdminIngestionController {
    private final PolicyIngestionService policyIngestionService;

    public record IngestRequest(String resourcePath, String documentType) {}

    @PostMapping("/ingest")
    @Operation(summary = "Ingest a single policy PDF (ITC_HS_SCHEDULE, DGFT_POLICY, or DGR_MANUAL)")
    public ResponseEntity<PolicyDocument> ingestOne(@RequestBody IngestRequest request) {
        return ResponseEntity.ok(policyIngestionService.ingest(request.resourcePath(), request.documentType()));
    }

    @PostMapping("/ingest-all")
    @Operation(summary = "Ingest the standard set of policy PDFs expected in static/policy-docs/. " +
            "Requires files named exactly: itc-hs-schedule.pdf, dgft-policy.pdf, dgr-manual.pdf")
    public ResponseEntity<List<PolicyDocument>> ingestAll() {
        Map<String, String> defaults = Map.of(
                "classpath:static/policy-docs/itc-hs-schedule.pdf", "ITC_HS_SCHEDULE",
                "classpath:static/policy-docs/dgft-policy.pdf", "DGFT_POLICY",
                "classpath:static/policy-docs/dgr-manual.pdf", "DGR_MANUAL"
        );
        return ResponseEntity.ok(policyIngestionService.ingestAll(defaults));
    }
}

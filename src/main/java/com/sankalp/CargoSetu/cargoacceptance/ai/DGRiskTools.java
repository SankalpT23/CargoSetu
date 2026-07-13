package com.sankalp.CargoSetu.cargoacceptance.ai;

import lombok.RequiredArgsConstructor;
import org.springframework.ai.document.Document;
import org.springframework.ai.tool.annotation.Tool;
import org.springframework.ai.vectorstore.SearchRequest;
import org.springframework.ai.vectorstore.VectorStore;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

/**
 * Tools the DG risk-scoring model can call mid-reasoning, instead of us
 * pre-fetching everything into one giant prompt. Lets the model decide what
 * it actually needs to look up for the specific UN number/class in front of it.
 */
@Component
@RequiredArgsConstructor
public class DGRiskTools {

    private final VectorStore vectorStore;

    // Mocked, clearly-labeled rule: certain classes are restricted to cargo-only
    // aircraft under IATA DGR. Extend with real class-by-class rules as needed.
    private static final Set<String> CARGO_AIRCRAFT_ONLY_CLASSES = Set.of(
            "CLASS_1_EXPLOSIVES", "CLASS_7_RADIOACTIVE"
    );

    @Tool(description = "Look up IATA DGR packing instructions and handling requirements for a given UN number and DG class, from the ingested DGR manual excerpts.")
    public String lookupPackingInstructions(String unNumber, String dgClass) {
        List<Document> chunks = vectorStore.similaritySearch(
                SearchRequest.builder().query("UN " + unNumber + " " + dgClass + " packing instruction")
                        .topK(4)
                        .filterExpression("documentType == 'DGR_MANUAL'")
                        .build()
        );

        if (chunks.isEmpty()) {
            return "No matching DGR manual excerpts found for UN" + unNumber + " (" + dgClass + ").";
        }

        return chunks.stream().map(Document::getText).collect(Collectors.joining("\n---\n"));
    }

    @Tool(description = "Check whether a given DG class is restricted to cargo-only aircraft (cannot be carried on passenger flights).")
    public String checkAircraftLimitation(String dgClass) {
        boolean cargoOnly = CARGO_AIRCRAFT_ONLY_CLASSES.contains(dgClass.toUpperCase());
        return cargoOnly
                ? dgClass + " is restricted to CARGO-ONLY aircraft per IATA DGR -- not permitted on passenger flights."
                : dgClass + " may be carried on passenger aircraft, subject to standard DGR packing/quantity limits.";
    }
}

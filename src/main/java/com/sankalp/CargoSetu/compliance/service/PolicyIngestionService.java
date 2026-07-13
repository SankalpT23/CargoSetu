package com.sankalp.CargoSetu.compliance.service;

import com.sankalp.CargoSetu.compliance.entity.PolicyDocument;
import com.sankalp.CargoSetu.compliance.repository.PolicyDocumentRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.springframework.ai.document.Document;
import org.springframework.ai.vectorstore.VectorStore;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.ResourceLoader;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.IOException;
import java.io.InputStream;
import java.time.Instant;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class PolicyIngestionService {

    private static final int EMBEDDING_BATCH_SIZE = 100;

    private final VectorStore vectorStore;
    private final PolicyDocumentRepository policyDocumentRepository;
    private final ResourceLoader resourceLoader;

    @Value("${setucargo.ingestion.chunk-size}")
    private int chunkSize;

    @Value("${setucargo.ingestion.chunk-overlap}")
    private int chunkOverlap;

    @Transactional
    public PolicyDocument ingest(String resourcePath, String documentType) {
        String fileName = extractFileName(resourcePath);

        PolicyDocument policyDocument = policyDocumentRepository.findByFileName(fileName)
                .orElseGet(() -> PolicyDocument.builder()
                        .fileName(fileName)
                        .documentType(documentType)
                        .build());

        policyDocument.setIngestionStatus("IN_PROGRESS");
        policyDocument = policyDocumentRepository.save(policyDocument);

        try {
            String rawText = extractText(resourcePath);
            List<String> chunks = chunkText(rawText, chunkSize, chunkOverlap);
            List<Document> aiDocuments = new ArrayList<>(chunks.size());

            for (int i = 0; i < chunks.size(); i++) {
                Map<String, Object> metadata = new HashMap<>();
                metadata.put("source", fileName);
                metadata.put("documentType", documentType);
                metadata.put("chunkIndex", i);
                metadata.put("totalChunks", chunks.size());
                aiDocuments.add(new Document(chunks.get(i), metadata));
            }

            for (int i = 0; i < aiDocuments.size(); i += EMBEDDING_BATCH_SIZE) {
                int end = Math.min(i + EMBEDDING_BATCH_SIZE, aiDocuments.size());
                vectorStore.add(aiDocuments.subList(i, end));
                log.info("Ingested chunks {}-{} of {} for '{}'", i + 1, end, aiDocuments.size(), fileName);
            }

            policyDocument.setTotalChunks(chunks.size());
            policyDocument.setIngestionStatus("COMPLETED");
            policyDocument.setIngestedAt(Instant.now());
            log.info("Ingested '{}' as {} chunks (type={})", fileName, chunks.size(), documentType);
        } catch (Exception e) {
            policyDocument.setIngestionStatus("FAILED");
            log.error("Failed to ingest policy document '{}'", fileName, e);
            throw new PolicyIngestionException("Ingestion failed for " + fileName, e);
        }

        return policyDocumentRepository.save(policyDocument);
    }

    public List<PolicyDocument> ingestAll(Map<String, String> resourcePathToDocumentType) {
        List<PolicyDocument> results = new ArrayList<>();
        resourcePathToDocumentType.forEach((path, type) -> results.add(ingest(path, type)));
        return results;
    }

    private String extractText(String resourcePath) {
        Resource resource = resourceLoader.getResource(resourcePath);
        java.io.File tempFile = null;
        try {
            tempFile = java.io.File.createTempFile("policy-", ".pdf");
            try (InputStream inputStream = resource.getInputStream();
                 java.io.FileOutputStream out = new java.io.FileOutputStream(tempFile)) {
                inputStream.transferTo(out);
            }
            try (PDDocument document = Loader.loadPDF(tempFile)) {
                PDFTextStripper stripper = new PDFTextStripper();
                stripper.setSortByPosition(true);
                return stripper.getText(document);
            }
        } catch (IOException e) {
            throw new PolicyIngestionException("Failed to read PDF at " + resourcePath, e);
        } finally {
            if (tempFile != null && tempFile.exists() && !tempFile.delete()) {
                log.warn("Could not delete temporary policy file {}", tempFile);
            }
        }
    }

    private List<String> chunkText(String text, int size, int overlap) {
        if (size <= 0 || overlap < 0 || overlap >= size) {
            throw new IllegalArgumentException("Chunk size must be positive and overlap must be between 0 and chunk size.");
        }

        List<String> chunks = new ArrayList<>();
        String normalized = text.replaceAll("\\s+", " ").trim();

        int start = 0;
        while (start < normalized.length()) {
            int maxEnd = Math.min(start + size, normalized.length());
            int end = maxEnd;

            // A break point must still move forward after overlap is reapplied.
            // Otherwise table-heavy PDF text can move the cursor backwards and
            // create an unbounded allocation loop.
            if (maxEnd < normalized.length()) {
                int lastPeriod = normalized.lastIndexOf('.', maxEnd);
                if (lastPeriod >= start + overlap) {
                    end = lastPeriod + 1;
                }
            }

            chunks.add(normalized.substring(start, end).trim());
            if (end == normalized.length()) {
                break;
            }
            start = end - overlap;
        }

        return chunks;
    }

    private String extractFileName(String resourcePath) {
        int lastSlash = resourcePath.lastIndexOf('/');
        return lastSlash >= 0 ? resourcePath.substring(lastSlash + 1) : resourcePath;
    }

    public static class PolicyIngestionException extends RuntimeException {
        public PolicyIngestionException(String message, Throwable cause) {
            super(message, cause);
        }
    }
}
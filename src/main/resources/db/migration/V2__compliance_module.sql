-- pgvector extension, needed for RAG embeddings in this same DB
CREATE EXTENSION IF NOT EXISTS vector;

-- Policy documents ingested for RAG (ITC-HS schedule, DGFT notes, DGR excerpts)
CREATE TABLE policy_documents (
                                  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                                  file_name       VARCHAR(255) NOT NULL,
                                  document_type   VARCHAR(50)  NOT NULL,   -- ITC_HS_SCHEDULE, DGFT_POLICY, DGR_MANUAL
                                  total_chunks    INTEGER      NOT NULL DEFAULT 0,
                                  ingestion_status VARCHAR(20) NOT NULL DEFAULT 'PENDING',  -- PENDING, IN_PROGRESS, COMPLETED, FAILED
                                  ingested_at     TIMESTAMPTZ,
                                  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ITC-HS classification result per shipment
CREATE TABLE itchs_classifications (
                                       id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                                       shipment_id           UUID NOT NULL UNIQUE REFERENCES shipments(id) ON DELETE CASCADE,
                                       itc_hs_code           VARCHAR(8) NOT NULL,
                                       schedule_description  TEXT NOT NULL,
                                       confidence_score      NUMERIC(4,3) NOT NULL,
                                       reasoning             TEXT,
                                       requires_license      BOOLEAN NOT NULL DEFAULT FALSE,
                                       license_category      VARCHAR(50),
                                       classified_at         TIMESTAMPTZ NOT NULL DEFAULT now(),

                                       CONSTRAINT chk_confidence_range CHECK (confidence_score BETWEEN 0 AND 1)
);

-- Compliance checks (DGFT license, SCOMET, sanctions list, etc.)
CREATE TABLE compliance_checks (
                                   id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                                   shipment_id   UUID NOT NULL REFERENCES shipments(id) ON DELETE CASCADE,
                                   check_type    VARCHAR(50) NOT NULL,   -- DGFT_LICENSE, SCOMET_CONTROLLED, SANCTIONS_LIST, ...
                                   status        VARCHAR(30) NOT NULL DEFAULT 'PENDING',
                                   remarks       TEXT,
                                   checked_by    VARCHAR(100) NOT NULL,   -- 'AI_ENGINE' or a user id
                                   checked_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_compliance_checks_shipment ON compliance_checks(shipment_id);
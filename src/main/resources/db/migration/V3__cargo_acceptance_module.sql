-- Dangerous goods declaration per shipment
CREATE TABLE dangerous_goods_info (
                                      id                     UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                                      shipment_id            UUID NOT NULL UNIQUE REFERENCES shipments(id) ON DELETE CASCADE,
                                      is_dangerous_goods     BOOLEAN NOT NULL DEFAULT FALSE,
                                      dg_class               VARCHAR(40),
                                      un_number              VARCHAR(10),
                                      packing_group          VARCHAR(10),
                                      handling_instructions  TEXT,
                                      test_report_reference  VARCHAR(100)     -- points to a ledger_entries.id
);

-- AI-generated DG risk assessment
CREATE TABLE dg_risk_assessments (
                                     id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                                     shipment_id           UUID NOT NULL REFERENCES shipments(id) ON DELETE CASCADE,
                                     risk_level            VARCHAR(20) NOT NULL,   -- LOW, MEDIUM, HIGH, CRITICAL
                                     risk_score            NUMERIC(5,2) NOT NULL,
                                     identified_gaps       TEXT,
                                     recommended_actions   TEXT,
                                     assessed_at           TIMESTAMPTZ NOT NULL DEFAULT now(),

                                     CONSTRAINT chk_risk_score_range CHECK (risk_score BETWEEN 0 AND 100)
);

-- Milestone events (DCC, DGV, RFC, EXC) — mirrors what gets published to Kafka
CREATE TABLE milestone_events (
                                  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                                  shipment_id       UUID NOT NULL REFERENCES shipments(id) ON DELETE CASCADE,
                                  code              VARCHAR(10) NOT NULL,    -- DCC, DGV, RFC, EXC
                                  triggered_by      VARCHAR(50) NOT NULL,    -- EXPORTER, AIRLINE_GHA, CUSTOMS, AI_ENGINE
                                  exception_reason  TEXT,
                                  occurred_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_milestone_events_shipment ON milestone_events(shipment_id);
CREATE INDEX idx_milestone_events_code ON milestone_events(code);
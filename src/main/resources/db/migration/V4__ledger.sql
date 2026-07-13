-- Append-only, hash-chained ledger. No updates/deletes are ever performed on this table
-- at the application layer -- enforce that with DB privileges once you set up roles.
CREATE TABLE ledger_entries (
                                id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                                shipment_id    UUID NOT NULL,
                                entry_type     VARCHAR(50) NOT NULL,   -- CLASSIFICATION, DG_TEST_REPORT, COMPLIANCE_CHECK, MILESTONE
                                payload        TEXT NOT NULL,           -- JSON snapshot of the record being ledgered
                                current_hash   VARCHAR(64) NOT NULL UNIQUE,
                                previous_hash  VARCHAR(64) NOT NULL,
                                created_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_ledger_shipment ON ledger_entries(shipment_id);
CREATE INDEX idx_ledger_created_at ON ledger_entries(created_at);
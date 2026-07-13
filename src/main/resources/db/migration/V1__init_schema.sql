-- Exporters
CREATE TABLE exporters (
                           id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                           company_name    VARCHAR(255) NOT NULL,
                           iec_code        VARCHAR(20)  NOT NULL UNIQUE,
                           gstin           VARCHAR(20)  NOT NULL,
                           address         TEXT,
                           contact_email   VARCHAR(255),
                           contact_phone   VARCHAR(20)
);

-- Consignees (overseas buyers)
CREATE TABLE consignees (
                            id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                            company_name    VARCHAR(255) NOT NULL,
                            country         VARCHAR(100) NOT NULL,
                            address         TEXT,
                            contact_email   VARCHAR(255),
                            contact_phone   VARCHAR(20)
);

-- Shipments (aggregate root)
CREATE TABLE shipments (
                           id                       UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                           shipment_reference       VARCHAR(50) NOT NULL UNIQUE,
                           exporter_id              UUID NOT NULL REFERENCES exporters(id),
                           consignee_id             UUID NOT NULL REFERENCES consignees(id),
                           product_description      TEXT NOT NULL,
                           declared_value           NUMERIC(15,2) NOT NULL,
                           currency                 VARCHAR(3) NOT NULL,
                           origin_airport_code      VARCHAR(3) NOT NULL,
                           destination_airport_code VARCHAR(3) NOT NULL,
                           status                   VARCHAR(30) NOT NULL DEFAULT 'DRAFT',
                           created_at               TIMESTAMPTZ NOT NULL DEFAULT now(),
                           updated_at               TIMESTAMPTZ NOT NULL DEFAULT now(),

                           CONSTRAINT chk_declared_value_positive CHECK (declared_value > 0)
);

CREATE INDEX idx_shipments_status ON shipments(status);
CREATE INDEX idx_shipments_exporter ON shipments(exporter_id);
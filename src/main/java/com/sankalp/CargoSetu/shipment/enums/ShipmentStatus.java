package com.sankalp.CargoSetu.shipment.enums;

public enum ShipmentStatus{
    DRAFT,                    // shipment created, not yet classified
    CLASSIFIED,                // ITC-HS classification complete
    COMPLIANCE_IN_PROGRESS,
    COMPLIANCE_CLEARED,        // customs/DGFT side cleared
    COMPLIANCE_BLOCKED,
    ACCEPTANCE_IN_PROGRESS,    // now in airport cargo acceptance flow
    READY_FOR_CARRIAGE,        // RFC milestone hit
    ACCEPTANCE_BLOCKED,
    DEPARTED
}
export type Persona = "EXPORTER" | "AIRLINE_GHA" | "CUSTOMS";

export type ShipmentStatus =
  | "DRAFT"
  | "CLASSIFIED"
  | "COMPLIANCE_IN_PROGRESS"
  | "COMPLIANCE_CLEARED"
  | "COMPLIANCE_BLOCKED"
  | "ACCEPTANCE_IN_PROGRESS"
  | "READY_FOR_CARRIAGE"
  | "ACCEPTANCE_BLOCKED"
  | "DEPARTED";

export interface Exporter {
  id: string;
  companyName: string;
  iecCode: string;
  gstin?: string;
  contactEmail?: string;
  contactPhone?: string;
  address?: string;
}

export interface CreateExporterRequest {
  companyName: string;
  iecCode: string;
  gstin?: string;
  contactEmail?: string;
  contactPhone?: string;
  address?: string;
}

export interface Consignee {
  id: string;
  companyName: string;
  country: string;
  address?: string;
}

export interface CreateConsigneeRequest {
  companyName: string;
  country: string;
  address?: string;
}

export interface CreateShipmentRequest {
  exporterId: string;
  consigneeId: string;
  productDescription: string;
  declaredValue: number;
  currency: string;
  originAirportCode: string;
  destinationAirportCode: string;
}

export interface Shipment {
  id: string;
  shipmentReference: string;
  exporterName: string;
  consigneeName: string;
  productDescription: string;
  declaredValue: number;
  currency: string;
  originAirportCode: string;
  destinationAirportCode: string;
  status: ShipmentStatus;
  createdAt: string;
  updatedAt: string;
}

export interface ITCHSClassification {
  id: string;
  itcHsCode: string;
  scheduleDescription: string;
  confidenceScore: number;
  reasoning: string;
  requiresLicense: boolean;
  licenseCategory: string | null;
  classifiedAt: string;
}

export type ComplianceCheckType =
  | "DGFT_LICENSE"
  | "SCOMET_CONTROLLED"
  | "SANCTIONS_LIST"
  | "PROHIBITED_GOODS"
  | "RESTRICTED_GOODS";

export type ComplianceStatus =
  | "PENDING"
  | "PASSED"
  | "FAILED"
  | "MANUAL_REVIEW_REQUIRED";

export interface ComplianceCheck {
  id: string;
  checkType: ComplianceCheckType;
  status: ComplianceStatus;
  remarks: string;
  checkedBy: string;
  checkedAt: string;
  reviewedBy?: string;
  reviewedAt?: string;
}

export type DGClass =
  | "CLASS_1_EXPLOSIVES"
  | "CLASS_2_GASES"
  | "CLASS_3_FLAMMABLE_LIQUIDS"
  | "CLASS_4_FLAMMABLE_SOLIDS"
  | "CLASS_5_OXIDIZERS"
  | "CLASS_6_TOXIC_INFECTIOUS"
  | "CLASS_7_RADIOACTIVE"
  | "CLASS_8_CORROSIVES"
  | "CLASS_9_MISCELLANEOUS";

export interface DeclareDangerousGoodsRequest {
  isDangerousGoods: boolean;
  dgClass?: DGClass;
  unNumber?: string;
  packingGroup?: string;
  handlingInstructions?: string;
  testReportReference?: string;
}

export interface DangerousGoods {
  id?: string;
  isDangerousGoods: boolean;
  dgClass?: DGClass;
  unNumber?: string;
  packingGroup?: string;
  handlingInstructions?: string;
  testReportReference?: string;
}

export type RiskLevel = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";

export interface DGRiskAssessment {
  id: string;
  riskLevel: RiskLevel;
  riskScore: number;
  identifiedGaps: string;
  recommendedActions: string;
  assessedAt: string;
}

export type MilestoneCode = "DCC" | "DGV" | "RFC" | "EXC";

export interface FireMilestoneRequest {
  code: MilestoneCode;
  triggeredBy: string;
  exceptionReason: string | null;
}

export interface MilestoneEvent {
  id: string;
  code: MilestoneCode;
  triggeredBy: string;
  exceptionReason: string | null;
  occurredAt: string;
}

export interface PersonaNotification {
  shipmentId: string;
  shipmentReference: string;
  message: string;
  receivedAt: string;
}

export interface LedgerVerificationResult {
  shipmentId: string;
  valid: boolean;
  totalEntries: number;
  firstBrokenEntryIndex: number | null;
  message: string;
}

export interface LedgerEntry {
  id: string;
  shipmentId: string;
  entryType: string;
  payload: string;
  currentHash: string;
  previousHash: string;
  createdAt: string;
}

export interface Page<T> {
  content: T[];
  totalElements?: number;
  totalPages?: number;
  number?: number;
  size?: number;
}

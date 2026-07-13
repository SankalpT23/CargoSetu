import type {
  ComplianceCheck,
  Consignee,
  CreateConsigneeRequest,
  CreateExporterRequest,
  CreateShipmentRequest,
  DangerousGoods,
  DeclareDangerousGoodsRequest,
  DGRiskAssessment,
  Exporter,
  FireMilestoneRequest,
  ITCHSClassification,
  LedgerEntry,
  LedgerVerificationResult,
  MilestoneEvent,
  Page,
  Persona,
  PersonaNotification,
  Shipment,
} from "./types";

const BASE_URL =
  (import.meta.env.VITE_API_BASE_URL as string | undefined) ??
  "http://localhost:8080";

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public body?: unknown,
  ) {
    super(message);
  }
}

async function request<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      ...(init.headers ?? {}),
    },
  });
  const text = await res.text();
  const data = text ? safeJson(text) : null;
  if (!res.ok) {
    const msg =
      (data && typeof data === "object" && "message" in data
        ? String((data as { message: unknown }).message)
        : null) ?? `Request failed: ${res.status}`;
    throw new ApiError(res.status, msg, data);
  }
  return data as T;
}

function safeJson(t: string): unknown {
  try {
    return JSON.parse(t);
  } catch {
    return t;
  }
}

export const api = {
  // exporters
  listExporters: () => request<Exporter[]>("/api/exporters"),
  createExporter: (body: CreateExporterRequest) =>
    request<Exporter>("/api/exporters", {
      method: "POST",
      body: JSON.stringify(body),
    }),

  // consignees
  listConsignees: () => request<Consignee[]>("/api/consignees"),
  createConsignee: (body: CreateConsigneeRequest) =>
    request<Consignee>("/api/consignees", {
      method: "POST",
      body: JSON.stringify(body),
    }),

  // shipments
  listShipments: (page = 0, size = 50) =>
    request<Page<Shipment> | Shipment[]>(
      `/api/shipments?page=${page}&size=${size}`,
    ),
  getShipment: (id: string) => request<Shipment>(`/api/shipments/${id}`),
  createShipment: (body: CreateShipmentRequest) =>
    request<Shipment>("/api/shipments", {
      method: "POST",
      body: JSON.stringify(body),
    }),

  // classification + compliance
  runClassification: (shipmentId: string) =>
    request<ITCHSClassification>(
      `/api/shipments/${shipmentId}/classification`,
      { method: "POST" },
    ),
  runComplianceChecks: (shipmentId: string) =>
    request<ComplianceCheck[]>(
      `/api/shipments/${shipmentId}/compliance-checks`,
      { method: "POST" },
    ),
  reviewManualCheck: (
    shipmentId: string,
    checkId: string,
    body: { decision: string; remarks: string; reviewedBy: string },
  ) =>
    request<ComplianceCheck>(
      `/api/shipments/${shipmentId}/compliance-checks/${checkId}/review`,
      {
        method: "PATCH",
        body: JSON.stringify(body),
      },
    ),

  // dangerous goods
  declareDangerousGoods: (
    shipmentId: string,
    body: DeclareDangerousGoodsRequest,
  ) =>
    request<DangerousGoods>(`/api/shipments/${shipmentId}/dangerous-goods`, {
      method: "POST",
      body: JSON.stringify(body),
    }),
  getDangerousGoods: (shipmentId: string) =>
    request<DangerousGoods | null>(
      `/api/shipments/${shipmentId}/dangerous-goods`,
    ),
  runDGRiskAssessment: (shipmentId: string) =>
    request<DGRiskAssessment>(
      `/api/shipments/${shipmentId}/dg-risk-assessment`,
      { method: "POST" },
    ),
  getDGRiskAssessment: async (shipmentId: string) => {
    try {
      return await request<DGRiskAssessment>(
        `/api/shipments/${shipmentId}/dg-risk-assessment`,
      );
    } catch (e) {
      if (e instanceof ApiError && e.status === 404) return null;
      throw e;
    }
  },

  // milestones
  listMilestones: (shipmentId: string) =>
    request<MilestoneEvent[]>(`/api/shipments/${shipmentId}/milestones`),
  fireMilestone: (shipmentId: string, body: FireMilestoneRequest) =>
    request<MilestoneEvent>(`/api/shipments/${shipmentId}/milestones`, {
      method: "POST",
      body: JSON.stringify(body),
    }),

  // notifications
  listNotifications: (persona: Persona) =>
    request<PersonaNotification[]>(`/api/notifications/${persona}`),

  // ledger
  verifyLedger: (shipmentId: string) =>
    request<LedgerVerificationResult>(`/api/ledger/verify/${shipmentId}`),
  getLedger: (shipmentId: string) =>
    request<LedgerEntry[]>(`/api/ledger/${shipmentId}`),
};

export function unwrapPage<T>(v: Page<T> | T[]): T[] {
  if (Array.isArray(v)) return v;
  return v.content ?? [];
}

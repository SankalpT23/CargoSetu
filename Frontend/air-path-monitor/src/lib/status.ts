import type {
  ComplianceStatus,
  MilestoneCode,
  RiskLevel,
  ShipmentStatus,
} from "./types";

type Tone = "success" | "warning" | "danger" | "info" | "muted";

export const shipmentStatusTone: Record<ShipmentStatus, Tone> = {
  DRAFT: "muted",
  CLASSIFIED: "info",
  COMPLIANCE_IN_PROGRESS: "info",
  COMPLIANCE_CLEARED: "success",
  COMPLIANCE_BLOCKED: "danger",
  ACCEPTANCE_IN_PROGRESS: "info",
  READY_FOR_CARRIAGE: "success",
  ACCEPTANCE_BLOCKED: "danger",
  DEPARTED: "success",
};

export const shipmentStatusLabel: Record<ShipmentStatus, string> = {
  DRAFT: "Draft",
  CLASSIFIED: "Classified",
  COMPLIANCE_IN_PROGRESS: "Compliance in progress",
  COMPLIANCE_CLEARED: "Compliance cleared",
  COMPLIANCE_BLOCKED: "Compliance blocked",
  ACCEPTANCE_IN_PROGRESS: "Acceptance in progress",
  READY_FOR_CARRIAGE: "Ready for carriage",
  ACCEPTANCE_BLOCKED: "Acceptance blocked",
  DEPARTED: "Departed",
};

export const complianceStatusTone: Record<ComplianceStatus, Tone> = {
  PENDING: "muted",
  PASSED: "success",
  FAILED: "danger",
  MANUAL_REVIEW_REQUIRED: "warning",
};

export const riskLevelTone: Record<RiskLevel, Tone> = {
  LOW: "success",
  MEDIUM: "warning",
  HIGH: "danger",
  CRITICAL: "danger",
};

export const milestoneLabel: Record<MilestoneCode, string> = {
  DCC: "Documents Confirmed",
  DGV: "DG Verified",
  RFC: "Ready for Carriage",
  EXC: "Exception Raised",
};

export const milestoneShort: Record<MilestoneCode, string> = {
  DCC: "DCC",
  DGV: "DGV",
  RFC: "RFC",
  EXC: "EXC",
};

export const toneClasses: Record<Tone, { bg: string; text: string; border: string; dot: string; bar: string }> = {
  success: {
    bg: "bg-[color:oklch(0.72_0.16_155/0.14)]",
    text: "text-[color:oklch(0.82_0.16_155)]",
    border: "border-[color:oklch(0.72_0.16_155/0.35)]",
    dot: "bg-[color:oklch(0.72_0.16_155)]",
    bar: "bg-[color:oklch(0.72_0.16_155)]",
  },
  warning: {
    bg: "bg-[color:oklch(0.78_0.15_75/0.14)]",
    text: "text-[color:oklch(0.86_0.15_75)]",
    border: "border-[color:oklch(0.78_0.15_75/0.35)]",
    dot: "bg-[color:oklch(0.78_0.15_75)]",
    bar: "bg-[color:oklch(0.78_0.15_75)]",
  },
  danger: {
    bg: "bg-[color:oklch(0.66_0.22_25/0.16)]",
    text: "text-[color:oklch(0.78_0.22_25)]",
    border: "border-[color:oklch(0.66_0.22_25/0.4)]",
    dot: "bg-[color:oklch(0.66_0.22_25)]",
    bar: "bg-[color:oklch(0.66_0.22_25)]",
  },
  info: {
    bg: "bg-[color:oklch(0.72_0.16_230/0.14)]",
    text: "text-[color:oklch(0.82_0.16_230)]",
    border: "border-[color:oklch(0.72_0.16_230/0.4)]",
    dot: "bg-[color:oklch(0.72_0.16_230)]",
    bar: "bg-[color:oklch(0.72_0.16_230)]",
  },
  muted: {
    bg: "bg-white/5",
    text: "text-muted-foreground",
    border: "border-white/10",
    dot: "bg-muted-foreground",
    bar: "bg-muted-foreground",
  },
};

export function shortHash(h: string | null | undefined, n = 6): string {
  if (!h) return "—";
  if (h.length <= n * 2) return h;
  return `${h.slice(0, n)}…${h.slice(-4)}`;
}

export function formatDate(iso: string): string {
  try {
    const d = new Date(iso);
    return d.toLocaleString(undefined, {
      month: "short",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  } catch {
    return iso;
  }
}

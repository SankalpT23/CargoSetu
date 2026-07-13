import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import type {
  ComplianceCheck,
  DangerousGoods,
  DGClass,
  DGRiskAssessment,
  DeclareDangerousGoodsRequest,
  ITCHSClassification,
} from "@/lib/types";
import {
  complianceStatusTone,
  formatDate,
  riskLevelTone,
  toneClasses,
} from "@/lib/status";
import { StatusBadge } from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import {
  AlertTriangle,
  BadgeCheck,
  FileWarning,
  FlaskConical,
  Sparkles,
  Loader2,
} from "lucide-react";
import { cn } from "@/lib/utils";

const CHECK_LABELS: Record<string, string> = {
  DGFT_LICENSE: "DGFT License",
  SCOMET_CONTROLLED: "SCOMET Controlled",
  SANCTIONS_LIST: "Sanctions List",
  PROHIBITED_GOODS: "Prohibited Goods",
  RESTRICTED_GOODS: "Restricted Goods",
};

const DG_CLASSES: DGClass[] = [
  "CLASS_1_EXPLOSIVES",
  "CLASS_2_GASES",
  "CLASS_3_FLAMMABLE_LIQUIDS",
  "CLASS_4_FLAMMABLE_SOLIDS",
  "CLASS_5_OXIDIZERS",
  "CLASS_6_TOXIC_INFECTIOUS",
  "CLASS_7_RADIOACTIVE",
  "CLASS_8_CORROSIVES",
  "CLASS_9_MISCELLANEOUS",
];

function dgClassLabel(c: DGClass): string {
  const [num, ...rest] = c.split("_");
  return `${num.replace("CLASS", "Class ")} — ${rest.join(" ").toLowerCase()}`;
}

export function ClassificationPanel({
  shipmentId,
  readOnly,
  initial,
  onChange,
}: {
  shipmentId: string;
  readOnly?: boolean;
  initial?: ITCHSClassification | null;
  onChange?: (v: ITCHSClassification | null) => void;
}) {
  const [data, setData] = useState<ITCHSClassification | null>(initial ?? null);
  const [loading, setLoading] = useState(false);

  useEffect(() => setData(initial ?? null), [initial]);

  async function run() {
    setLoading(true);
    try {
      const res = await api.runClassification(shipmentId);
      setData(res);
      onChange?.(res);
      toast.success("Classification complete");
    } catch (e) {
      toast.error(`Classification failed — ${(e as Error).message}`);
    } finally {
      setLoading(false);
    }
  }

  const conf = Math.round((data?.confidenceScore ?? 0) * 100);

  return (
    <SectionCard
      icon={Sparkles}
      title="ITC-HS classification"
      subtitle="AI-classified against India's trade code schedule"
      action={
        !readOnly && (
          <Button size="sm" onClick={run} disabled={loading}>
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Classifying…
              </>
            ) : data ? (
              "Re-run classification"
            ) : (
              "Run classification"
            )}
          </Button>
        )
      }
    >
      {!data && !loading && (
        <EmptyBlock text={readOnly ? "Exporter has not classified this shipment." : "No classification yet. Run the AI classifier to generate an ITC-HS code."} />
      )}
      {loading && !data && (
        <div className="grid gap-3 sm:grid-cols-2">
          <Skeleton className="h-20" />
          <Skeleton className="h-20" />
          <Skeleton className="col-span-full h-16" />
        </div>
      )}
      {data && (
        <div className="grid gap-4 sm:grid-cols-[1fr_auto]">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <div className="mono rounded-md border border-primary/30 bg-primary/10 px-2.5 py-1 text-lg font-semibold text-primary">
                {data.itcHsCode}
              </div>
              {data.requiresLicense ? (
                <StatusBadge tone="warning">
                  License required
                  {data.licenseCategory ? ` · ${data.licenseCategory}` : ""}
                </StatusBadge>
              ) : (
                <StatusBadge tone="success">No license required</StatusBadge>
              )}
            </div>
            <p className="mt-2 text-sm font-medium">{data.scheduleDescription}</p>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              {data.reasoning}
            </p>
            <div className="mono mt-3 text-[11px] text-muted-foreground">
              Classified {formatDate(data.classifiedAt)}
            </div>
          </div>
          <ConfidenceRing value={conf} />
        </div>
      )}
    </SectionCard>
  );
}

function ConfidenceRing({ value }: { value: number }) {
  const size = 96;
  const stroke = 8;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const off = c - (value / 100) * c;
  const tone = value >= 80 ? "success" : value >= 60 ? "info" : value >= 40 ? "warning" : "danger";
  const t = toneClasses[tone];
  return (
    <div className="flex flex-col items-center justify-center">
      <div className="relative">
        <svg width={size} height={size} className="-rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            strokeWidth={stroke}
            className="stroke-border"
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={c}
            strokeDashoffset={off}
            className={cn("transition-all", t.text)}
            style={{ stroke: "currentColor" }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="mono text-xl font-semibold">{value}%</span>
        </div>
      </div>
      <span className="mono mt-2 text-[10px] uppercase tracking-widest text-muted-foreground">
        Confidence
      </span>
    </div>
  );
}

export function CompliancePanel({
  shipmentId,
  readOnly,
  initial,
  onChange,
}: {
  shipmentId: string;
  readOnly?: boolean;
  initial?: ComplianceCheck[] | null;
  onChange?: (v: ComplianceCheck[]) => void;
}) {
  const [checks, setChecks] = useState<ComplianceCheck[] | null>(initial ?? null);
  const [loading, setLoading] = useState(false);

  useEffect(() => setChecks(initial ?? null), [initial]);

  async function run() {
    setLoading(true);
    try {
      const res = await api.runComplianceChecks(shipmentId);
      setChecks(res);
      onChange?.(res);
      toast.success("Compliance checks complete");
    } catch (e) {
      toast.error(`Compliance failed — ${(e as Error).message}`);
    } finally {
      setLoading(false);
    }
  }

  return (
    <SectionCard
      icon={BadgeCheck}
      title="Compliance checks"
      subtitle="DGFT · SCOMET · Sanctions"
      action={
        !readOnly && (
          <Button size="sm" onClick={run} disabled={loading} variant="outline">
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Running…
              </>
            ) : checks && checks.length > 0 ? (
              "Re-run checks"
            ) : (
              "Run checks"
            )}
          </Button>
        )
      }
    >
      {!checks && !loading && (
        <EmptyBlock text={readOnly ? "No compliance checks run yet by the exporter." : "Run compliance checks after classification."} />
      )}
      {loading && !checks && (
        <div className="space-y-2">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-14" />
          ))}
        </div>
      )}
      {checks && checks.length > 0 && (
        <ul className="space-y-2">
          {checks.map((c) => {
            const tone = complianceStatusTone[c.status];
            const t = toneClasses[tone];
            return (
              <li
                key={c.id}
                className={cn(
                  "flex items-start gap-3 rounded-md border bg-surface/40 p-3",
                  t.border,
                )}
              >
                <span className={cn("mt-1 h-2 w-2 shrink-0 rounded-full", t.dot)} />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-medium">
                      {CHECK_LABELS[c.checkType] ?? c.checkType}
                    </span>
                    <StatusBadge tone={tone} dot={false}>
                      {c.status.replace(/_/g, " ")}
                    </StatusBadge>
                    <span className="mono text-[10px] uppercase tracking-widest text-muted-foreground">
                      by {c.checkedBy}
                    </span>
                    {c.status === "MANUAL_REVIEW_REQUIRED" && !readOnly && (
                      <ManualReviewDialog
                        shipmentId={shipmentId}
                        check={c}
                        onReviewed={(updated) => {
                          setChecks((prev) =>
                            prev ? prev.map((x) => (x.id === updated.id ? updated : x)) : null
                          );
                          onChange?.(checks ? checks.map((x) => (x.id === updated.id ? updated : x)) : []);
                        }}
                      />
                    )}
                    {c.reviewedBy && (
                      <span className="mono text-[10px] uppercase tracking-widest text-muted-foreground ml-2">
                        Reviewed by {c.reviewedBy}
                      </span>
                    )}
                  </div>
                  {c.remarks && (
                    <p className="mt-1 text-sm text-muted-foreground">{c.remarks}</p>
                  )}
                </div>
                <span className="mono shrink-0 text-[10px] text-muted-foreground">
                  {formatDate(c.checkedAt)}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </SectionCard>
  );
}

export function DangerousGoodsPanel({
  shipmentId,
  readOnly,
  initial,
  onChange,
}: {
  shipmentId: string;
  readOnly?: boolean;
  initial?: DangerousGoods | null;
  onChange?: (v: DangerousGoods) => void;
}) {
  const [dg, setDg] = useState<DangerousGoods | null>(initial ?? null);
  const [saving, setSaving] = useState(false);

  useEffect(() => setDg(initial ?? null), [initial]);

  const [form, setForm] = useState<DeclareDangerousGoodsRequest>({
    isDangerousGoods: initial?.isDangerousGoods ?? false,
    dgClass: initial?.dgClass,
    unNumber: initial?.unNumber,
    packingGroup: initial?.packingGroup,
    handlingInstructions: initial?.handlingInstructions,
    testReportReference: initial?.testReportReference,
  });

  useEffect(() => {
    if (initial) {
      setForm({
        isDangerousGoods: initial.isDangerousGoods,
        dgClass: initial.dgClass,
        unNumber: initial.unNumber,
        packingGroup: initial.packingGroup,
        handlingInstructions: initial.handlingInstructions,
        testReportReference: initial.testReportReference,
      });
    }
  }, [initial]);

  async function save() {
    setSaving(true);
    try {
      const res = await api.declareDangerousGoods(shipmentId, form);
      setDg(res);
      onChange?.(res);
      toast.success("Dangerous goods declaration saved");
    } catch (e) {
      toast.error(`Declaration failed — ${(e as Error).message}`);
    } finally {
      setSaving(false);
    }
  }

  if (readOnly) {
    return (
      <SectionCard
        icon={FileWarning}
        title="Dangerous goods"
        subtitle="Exporter declaration"
      >
        {!dg || !dg.isDangerousGoods ? (
          <EmptyBlock text="Declared as non-dangerous goods." />
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            <ReadField label="DG class" value={dg.dgClass ? dgClassLabel(dg.dgClass) : "—"} />
            <ReadField label="UN number" value={dg.unNumber} mono />
            <ReadField label="Packing group" value={dg.packingGroup} mono />
            <ReadField label="Test report ref" value={dg.testReportReference} mono />
            <ReadField
              label="Handling instructions"
              value={dg.handlingInstructions}
              className="sm:col-span-2"
            />
          </div>
        )}
      </SectionCard>
    );
  }

  return (
    <SectionCard
      icon={FileWarning}
      title="Dangerous goods"
      subtitle="Declare per IATA DGR"
      action={
        <Button size="sm" onClick={save} disabled={saving} variant="outline">
          {saving ? "Saving…" : "Save declaration"}
        </Button>
      }
    >
      <div className="mb-4 flex items-center justify-between rounded-md border bg-surface/40 p-3">
        <div>
          <div className="text-sm font-medium">Is this shipment DG?</div>
          <div className="text-xs text-muted-foreground">
            Toggle on to declare dangerous goods and enable risk assessment.
          </div>
        </div>
        <Switch
          checked={form.isDangerousGoods}
          onCheckedChange={(v) => setForm((f) => ({ ...f, isDangerousGoods: v }))}
        />
      </div>

      {form.isDangerousGoods && (
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">DG class</Label>
            <Select
              value={form.dgClass ?? ""}
              onValueChange={(v) => setForm((f) => ({ ...f, dgClass: v as DGClass }))}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select class" />
              </SelectTrigger>
              <SelectContent>
                {DG_CLASSES.map((c) => (
                  <SelectItem key={c} value={c}>
                    {dgClassLabel(c)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">UN number</Label>
            <Input
              className="mono"
              placeholder="UN3480"
              value={form.unNumber ?? ""}
              onChange={(e) => setForm((f) => ({ ...f, unNumber: e.target.value }))}
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">Packing group</Label>
            <Input
              className="mono"
              placeholder="II"
              value={form.packingGroup ?? ""}
              onChange={(e) => setForm((f) => ({ ...f, packingGroup: e.target.value }))}
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">Test report reference</Label>
            <Input
              className="mono"
              placeholder="UN 38.3 report ID"
              value={form.testReportReference ?? ""}
              onChange={(e) =>
                setForm((f) => ({ ...f, testReportReference: e.target.value }))
              }
            />
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label className="text-xs text-muted-foreground">Handling instructions</Label>
            <Textarea
              rows={2}
              value={form.handlingInstructions ?? ""}
              onChange={(e) =>
                setForm((f) => ({ ...f, handlingInstructions: e.target.value }))
              }
            />
          </div>
        </div>
      )}
    </SectionCard>
  );
}

export function DGRiskPanel({
  shipmentId,
  readOnly,
  enabled,
  initial,
  onChange,
}: {
  shipmentId: string;
  readOnly?: boolean;
  enabled: boolean;
  initial?: DGRiskAssessment | null;
  onChange?: (v: DGRiskAssessment) => void;
}) {
  const [data, setData] = useState<DGRiskAssessment | null>(initial ?? null);
  const [loading, setLoading] = useState(false);

  useEffect(() => setData(initial ?? null), [initial]);

  async function run() {
    setLoading(true);
    try {
      const res = await api.runDGRiskAssessment(shipmentId);
      setData(res);
      onChange?.(res);
      toast.success(`Risk assessed — ${res.riskLevel}`);
    } catch (e) {
      toast.error(`Risk assessment failed — ${(e as Error).message}`);
    } finally {
      setLoading(false);
    }
  }

  return (
    <SectionCard
      icon={FlaskConical}
      title="DG risk assessment"
      subtitle="AI-driven acceptance risk scoring"
      action={
        !readOnly &&
        enabled && (
          <Button size="sm" onClick={run} disabled={loading}>
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Assessing…
              </>
            ) : data ? (
              "Re-assess"
            ) : (
              "Run risk assessment"
            )}
          </Button>
        )
      }
    >
      {!enabled && (
        <EmptyBlock text="Declare dangerous goods first to enable risk assessment." />
      )}
      {enabled && !data && !loading && (
        <EmptyBlock text={readOnly ? "Risk assessment has not been run." : "Run AI risk scoring to surface gaps and required actions."} />
      )}
      {loading && !data && <Skeleton className="h-28" />}
      {data && (
        <RiskDisplay data={data} />
      )}
    </SectionCard>
  );
}

function RiskDisplay({ data }: { data: DGRiskAssessment }) {
  const tone = riskLevelTone[data.riskLevel];
  const t = toneClasses[tone];
  return (
    <div className="space-y-4">
      <div
        className={cn(
          "flex flex-wrap items-center justify-between gap-3 rounded-lg border p-4",
          t.border,
          t.bg,
        )}
      >
        <div className="flex items-center gap-3">
          <AlertTriangle className={cn("h-6 w-6", t.text)} />
          <div>
            <div className={cn("mono text-[10px] uppercase tracking-widest", t.text)}>
              Risk level
            </div>
            <div className={cn("text-2xl font-bold", t.text)}>{data.riskLevel}</div>
          </div>
        </div>
        <div className="text-right">
          <div className="mono text-[10px] uppercase tracking-widest text-muted-foreground">
            Score
          </div>
          <div className={cn("mono text-2xl font-bold", t.text)}>
            {data.riskScore}
            <span className="ml-0.5 text-sm text-muted-foreground">/100</span>
          </div>
        </div>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-border">
        <div
          className={cn("h-full transition-all", t.bar)}
          style={{ width: `${Math.min(100, Math.max(0, data.riskScore))}%` }}
        />
      </div>
      {data.identifiedGaps && (
        <div>
          <div className="mono text-[10px] uppercase tracking-widest text-muted-foreground">
            Identified gaps
          </div>
          <p className="mt-1 text-sm leading-relaxed">{data.identifiedGaps}</p>
        </div>
      )}
      {data.recommendedActions && (
        <div>
          <div className="mono text-[10px] uppercase tracking-widest text-muted-foreground">
            Recommended actions
          </div>
          <p className="mt-1 text-sm leading-relaxed">{data.recommendedActions}</p>
        </div>
      )}
      <div className="mono text-[11px] text-muted-foreground">
        Assessed {formatDate(data.assessedAt)}
      </div>
    </div>
  );
}

export function SectionCard({
  icon: Icon,
  title,
  subtitle,
  action,
  children,
}: {
  icon: React.ElementType;
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-lg border bg-card">
      <header className="flex items-center justify-between border-b px-5 py-3">
        <div className="flex items-center gap-2.5">
          <Icon className="h-4 w-4 text-primary" />
          <div>
            <h2 className="text-sm font-semibold">{title}</h2>
            {subtitle && (
              <p className="text-[11px] text-muted-foreground">{subtitle}</p>
            )}
          </div>
        </div>
        {action}
      </header>
      <div className="p-5">{children}</div>
    </section>
  );
}

function EmptyBlock({ text }: { text: string }) {
  return (
    <div className="rounded-md border border-dashed bg-surface/30 p-6 text-center text-xs text-muted-foreground">
      {text}
    </div>
  );
}

function ReadField({
  label,
  value,
  mono,
  className,
}: {
  label: string;
  value: string | null | undefined;
  mono?: boolean;
  className?: string;
}) {
  return (
    <div className={className}>
      <div className="mono text-[10px] uppercase tracking-widest text-muted-foreground">
        {label}
      </div>
      <div className={cn("mt-0.5 text-sm", mono && "mono", !value && "text-muted-foreground")}>
        {value || "—"}
      </div>
    </div>
  );
}

function ManualReviewDialog({
  shipmentId,
  check,
  onReviewed,
}: {
  shipmentId: string;
  check: ComplianceCheck;
  onReviewed: (updated: ComplianceCheck) => void;
}) {
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [remarks, setRemarks] = useState("");
  const [decision, setDecision] = useState<"PASSED" | "FAILED" | "">("");

  async function submit() {
    if (!decision || !remarks.trim()) {
      toast.error("Decision and remarks are required.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await api.reviewManualCheck(shipmentId, check.id, {
        decision,
        remarks,
        reviewedBy: "Customs Officer", // hardcoded for demo or use persona if available
      });
      onReviewed(res);
      toast.success("Manual review recorded");
      setOpen(false);
    } catch (e) {
      toast.error(`Review failed: ${(e as Error).message}`);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline" className="h-6 text-xs px-2 mt-2">
          Review
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Manual Compliance Review</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-1.5">
            <Label>Check Type</Label>
            <div className="text-sm font-medium">{CHECK_LABELS[check.checkType] ?? check.checkType}</div>
          </div>
          <div className="space-y-1.5">
            <Label>Remarks from AI</Label>
            <div className="text-sm text-muted-foreground">{check.remarks}</div>
          </div>
          <div className="space-y-1.5">
            <Label>Decision</Label>
            <Select
              value={decision}
              onValueChange={(v) => setDecision(v as "PASSED" | "FAILED")}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select decision" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="PASSED">Clear (Pass)</SelectItem>
                <SelectItem value="FAILED">Fail Compliance</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>Reviewer Remarks</Label>
            <Textarea
              rows={3}
              placeholder="Provide reason for decision..."
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setOpen(false)} disabled={submitting}>
              Cancel
            </Button>
            <Button onClick={submit} disabled={submitting || !decision || !remarks.trim()}>
              {submitting ? "Submitting..." : "Submit Review"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

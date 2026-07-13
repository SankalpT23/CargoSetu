import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { api } from "@/lib/api";
import type {
  DangerousGoods,
  DGRiskAssessment,
  MilestoneCode,
  MilestoneEvent,
  Shipment,
} from "@/lib/types";
import { ShipmentHeader } from "./exporter.$id";
import { NotificationFeed } from "@/components/NotificationFeed";
import { MilestoneTimeline } from "@/components/MilestoneTimeline";
import {
  ClassificationPanel,
  CompliancePanel,
  DangerousGoodsPanel,
  DGRiskPanel,
  SectionCard,
} from "@/components/ShipmentPanels";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { AlertTriangle, ArrowLeft, CheckCircle2, PackageCheck, ShieldCheck } from "lucide-react";
import { milestoneLabel } from "@/lib/status";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/airline/$id")({
  component: AirlineReview,
});

function AirlineReview() {
  const { id } = Route.useParams();
  const [shipment, setShipment] = useState<Shipment | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [dg, setDg] = useState<DangerousGoods | null>(null);
  const [milestones, setMilestones] = useState<MilestoneEvent[]>([]);
  const [risk, setRisk] = useState<DGRiskAssessment | null>(null);

  async function loadShipment() {
    try {
      setShipment(await api.getShipment(id));
    } catch (e) {
      setError((e as Error).message);
    }
  }
  async function loadDg() {
    try {
      const d = await api.getDangerousGoods(id);
      setDg(d);
      if (d?.isDangerousGoods) {
        setRisk(await api.getDGRiskAssessment(id).catch(() => null));
      }
    } catch {
      setDg(null);
    }
  }
  async function loadMs() {
    try {
      setMilestones(await api.listMilestones(id));
    } catch {
      /* noop */
    }
  }

  useEffect(() => {
    loadShipment();
    loadDg();
    loadMs();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  if (error) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-16 text-center">
        <h1 className="text-lg font-semibold">Couldn't load shipment</h1>
        <p className="mt-1 text-sm text-muted-foreground">{error}</p>
        <Link
          to="/airline"
          className="mt-4 inline-flex items-center gap-1.5 text-sm text-primary hover:underline"
        >
          <ArrowLeft className="h-4 w-4" /> Back to queue
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1400px] px-6 py-8">
      <Link
        to="/airline"
        className="mono inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to queue
      </Link>

      {!shipment ? (
        <div className="mt-4 space-y-3">
          <Skeleton className="h-24 w-full rounded-lg" />
          <Skeleton className="h-40 w-full rounded-lg" />
        </div>
      ) : (
        <>
          <ShipmentHeader shipment={shipment} />

          <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_360px]">
            <div className="space-y-5">
              <MilestoneTimeline events={milestones} />
              <MilestoneActions
                shipmentId={shipment.id}
                events={milestones}
                onFired={() => {
                  loadMs();
                  loadShipment();
                }}
              />
              <ClassificationPanel shipmentId={shipment.id} readOnly />
              <CompliancePanel shipmentId={shipment.id} readOnly />
              <DangerousGoodsPanel shipmentId={shipment.id} readOnly initial={dg} />
              <DGRiskPanel
                shipmentId={shipment.id}
                enabled={Boolean(dg?.isDangerousGoods)}
                initial={risk}
                onChange={(v) => setRisk(v)}
              />
            </div>
            <aside className="lg:sticky lg:top-20 lg:h-[calc(100vh-6rem)]">
              <NotificationFeed persona="AIRLINE_GHA" />
            </aside>
          </div>
        </>
      )}
    </div>
  );
}

const ACTIONS: {
  code: MilestoneCode;
  icon: React.ElementType;
  label: string;
  hint: string;
  variant: "default" | "outline" | "destructive";
}[] = [
  {
    code: "DCC",
    icon: PackageCheck,
    label: "Confirm documents",
    hint: "DCC · exporter paperwork verified",
    variant: "outline",
  },
  {
    code: "DGV",
    icon: ShieldCheck,
    label: "Verify DG",
    hint: "DGV · dangerous goods handling verified",
    variant: "outline",
  },
  {
    code: "RFC",
    icon: CheckCircle2,
    label: "Clear for carriage",
    hint: "RFC · cargo accepted, ready for uplift",
    variant: "default",
  },
];

function MilestoneActions({
  shipmentId,
  events,
  onFired,
}: {
  shipmentId: string;
  events: MilestoneEvent[];
  onFired: () => void;
}) {
  const fired = new Set(events.map((e) => e.code));
  const [busy, setBusy] = useState<MilestoneCode | null>(null);
  const [excOpen, setExcOpen] = useState(false);
  const [excReason, setExcReason] = useState("");

  async function fire(code: MilestoneCode, reason: string | null = null) {
    setBusy(code);
    try {
      await api.fireMilestone(shipmentId, {
        code,
        triggeredBy: "AIRLINE_GHA",
        exceptionReason: reason,
      });
      toast.success(`${milestoneLabel[code]} recorded`);
      if (code === "EXC") {
        setExcOpen(false);
        setExcReason("");
      }
      onFired();
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusy(null);
    }
  }

  return (
    <SectionCard
      icon={PackageCheck}
      title="Acceptance actions"
      subtitle="Fire milestones as cargo moves through acceptance"
    >
      <div className="grid gap-3 sm:grid-cols-3">
        {ACTIONS.map(({ code, icon: Icon, label, hint, variant }) => {
          const done = fired.has(code);
          return (
            <button
              key={code}
              disabled={done || busy !== null}
              onClick={() => fire(code)}
              className={cn(
                "group flex flex-col items-start gap-2 rounded-lg border p-4 text-left transition-colors",
                done
                  ? "border-[color:oklch(0.72_0.16_155/0.35)] bg-[color:oklch(0.72_0.16_155/0.08)]"
                  : "hover:border-primary/40 hover:bg-surface-elevated",
                busy === code && "opacity-70",
              )}
            >
              <div className="flex w-full items-center justify-between">
                <div
                  className={cn(
                    "flex h-8 w-8 items-center justify-center rounded-md border",
                    done
                      ? "border-[color:oklch(0.72_0.16_155/0.4)] bg-[color:oklch(0.72_0.16_155/0.15)] text-[color:oklch(0.82_0.16_155)]"
                      : "bg-surface text-primary",
                  )}
                >
                  <Icon className="h-4 w-4" />
                </div>
                <span className="mono text-[10px] uppercase tracking-widest text-muted-foreground">
                  {done ? "Recorded" : variant === "default" ? "Primary" : "Action"}
                </span>
              </div>
              <div>
                <div className="text-sm font-semibold">{label}</div>
                <div className="text-xs text-muted-foreground">{hint}</div>
              </div>
            </button>
          );
        })}
      </div>

      <div className="mt-4 rounded-md border border-[color:oklch(0.66_0.22_25/0.35)] bg-[color:oklch(0.66_0.22_25/0.08)] p-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-[color:oklch(0.78_0.22_25)]" />
            <div>
              <div className="text-sm font-semibold text-[color:oklch(0.82_0.22_25)]">
                Raise exception
              </div>
              <div className="text-xs text-muted-foreground">
                EXC · halts acceptance and notifies exporter and customs
              </div>
            </div>
          </div>
          {!excOpen && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setExcOpen(true)}
              disabled={busy !== null}
            >
              Raise EXC
            </Button>
          )}
        </div>
        {excOpen && (
          <div className="mt-3 space-y-2">
            <Textarea
              value={excReason}
              onChange={(e) => setExcReason(e.target.value)}
              rows={2}
              placeholder="Reason (e.g. UN 38.3 test report missing, packing group mismatch…)"
            />
            <div className="flex justify-end gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setExcOpen(false);
                  setExcReason("");
                }}
              >
                Cancel
              </Button>
              <Button
                variant="destructive"
                size="sm"
                disabled={!excReason.trim() || busy !== null}
                onClick={() => fire("EXC", excReason.trim())}
              >
                {busy === "EXC" ? "Filing…" : "File exception"}
              </Button>
            </div>
          </div>
        )}
      </div>
    </SectionCard>
  );
}

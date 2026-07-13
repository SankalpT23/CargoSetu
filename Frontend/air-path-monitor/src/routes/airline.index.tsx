import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { api, unwrapPage } from "@/lib/api";
import type { DangerousGoods, DGRiskAssessment, Shipment } from "@/lib/types";
import {
  formatDate,
  riskLevelTone,
  shipmentStatusLabel,
  shipmentStatusTone,
  toneClasses,
} from "@/lib/status";
import { StatusBadge } from "@/components/StatusBadge";
import { NotificationFeed } from "@/components/NotificationFeed";
import { StatusStats } from "@/components/StatusStats";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertTriangle, ArrowRight, Filter, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/airline/")({
  component: AirlineConsole,
});

type Enriched = {
  shipment: Shipment;
  dg: DangerousGoods | null;
  risk: DGRiskAssessment | null;
};

const QUEUE_STATUSES = new Set([
  "COMPLIANCE_CLEARED",
  "ACCEPTANCE_IN_PROGRESS",
  "ACCEPTANCE_BLOCKED",
  "READY_FOR_CARRIAGE",
]);

const RISK_RANK: Record<string, number> = {
  CRITICAL: 4,
  HIGH: 3,
  MEDIUM: 2,
  LOW: 1,
};

function AirlineConsole() {
  const [rows, setRows] = useState<Enriched[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [onlyDG, setOnlyDG] = useState(false);

  async function load() {
    setRefreshing(true);
    try {
      const raw = await api.listShipments(0, 100);
      const list = unwrapPage(raw).filter((s) => QUEUE_STATUSES.has(s.status));
      const enriched: Enriched[] = await Promise.all(
        list.map(async (shipment) => {
          const dg = await api.getDangerousGoods(shipment.id).catch(() => null);
          const risk = dg?.isDangerousGoods
            ? await api.getDGRiskAssessment(shipment.id).catch(() => null)
            : null;
          return { shipment, dg, risk };
        }),
      );
      setRows(enriched);
      setError(null);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setRefreshing(false);
    }
  }

  useEffect(() => {
    load();
    const t = window.setInterval(load, 12000);
    return () => window.clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const sorted = useMemo(() => {
    if (!rows) return [];
    return [...rows]
      .filter((r) => (onlyDG ? r.dg?.isDangerousGoods : true))
      .sort((a, b) => {
        const ar = a.risk?.riskLevel ? RISK_RANK[a.risk.riskLevel] ?? 0 : a.dg?.isDangerousGoods ? 0.5 : 0;
        const br = b.risk?.riskLevel ? RISK_RANK[b.risk.riskLevel] ?? 0 : b.dg?.isDangerousGoods ? 0.5 : 0;
        if (br !== ar) return br - ar;
        return new Date(b.shipment.updatedAt).getTime() - new Date(a.shipment.updatedAt).getTime();
      });
  }, [rows, onlyDG]);

  return (
    <div className="mx-auto max-w-[1400px] px-6 py-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="mono text-[10px] uppercase tracking-widest text-primary">
            Airline / GHA console
          </div>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight">
            Incoming cargo queue
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Triaged by AI risk. Highest-risk DG shipments surface first.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setOnlyDG((v) => !v)}
          >
            <Filter className="h-4 w-4" />
            {onlyDG ? "Show all" : "DG only"}
          </Button>
          <Button variant="outline" size="sm" onClick={load} disabled={refreshing}>
            <RefreshCw className={cn("h-4 w-4", refreshing && "animate-spin")} />
            Refresh
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-3">
          <StatusStats shipments={rows?.map((r) => r.shipment) ?? null} />
          {error && (
            <div className="rounded-md border border-[color:oklch(0.66_0.22_25/0.4)] bg-[color:oklch(0.66_0.22_25/0.12)] p-4 text-sm text-[color:oklch(0.82_0.22_25)]">
              {error}
            </div>
          )}
          {rows === null && (
            <>
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-28 w-full rounded-lg" />
              ))}
            </>
          )}
          {rows && sorted.length === 0 && !error && (
            <div className="rounded-lg border border-dashed bg-card/50 p-10 text-center">
              <h3 className="text-sm font-semibold">Queue is clear</h3>
              <p className="mt-1 text-xs text-muted-foreground">
                No cargo currently awaiting acceptance.
              </p>
            </div>
          )}
          {sorted.map(({ shipment, dg, risk }) => (
            <QueueCard key={shipment.id} shipment={shipment} dg={dg} risk={risk} />
          ))}
        </div>
        <aside className="lg:sticky lg:top-20 lg:h-[calc(100vh-6rem)]">
          <NotificationFeed persona="AIRLINE_GHA" />
        </aside>
      </div>
    </div>
  );
}

function QueueCard({
  shipment,
  dg,
  risk,
}: {
  shipment: Shipment;
  dg: DangerousGoods | null;
  risk?: DGRiskAssessment | null;
}) {
  const tone = shipmentStatusTone[shipment.status];
  const t = toneClasses[tone];
  const isDG = dg?.isDangerousGoods;
  const riskTone = risk ? riskLevelTone[risk.riskLevel] : null;
  const rt = riskTone ? toneClasses[riskTone] : null;

  return (
    <Link
      to="/airline/$id"
      params={{ id: shipment.id }}
      className="group block overflow-hidden rounded-lg border bg-card transition-colors hover:border-primary/40"
    >
      <div className="flex">
        <div className={cn("w-1 shrink-0", rt ? rt.bar : isDG ? toneClasses.warning.bar : t.bar)} />
        <div className="flex-1 p-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="mono text-sm font-semibold">
                  {shipment.shipmentReference}
                </span>
                <StatusBadge tone={tone}>
                  {shipmentStatusLabel[shipment.status]}
                </StatusBadge>
                {isDG && (
                  <span className="inline-flex items-center gap-1 rounded-md border border-[color:oklch(0.78_0.15_75/0.4)] bg-[color:oklch(0.78_0.15_75/0.14)] px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[color:oklch(0.86_0.15_75)]">
                    <AlertTriangle className="h-3 w-3" />
                    DG · {dg?.dgClass?.replace("CLASS_", "Cls ").split("_")[0] ?? ""}
                  </span>
                )}
                {risk && rt && (
                  <span
                    className={cn(
                      "inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider",
                      rt.bg,
                      rt.text,
                      rt.border,
                    )}
                  >
                    <span className={cn("h-1.5 w-1.5 rounded-full", rt.dot)} />
                    Risk · {risk.riskLevel}
                  </span>
                )}
              </div>
              <p className="mt-1 line-clamp-1 text-sm text-muted-foreground">
                {shipment.productDescription}
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                <span>
                  Exporter <span className="text-foreground">{shipment.exporterName}</span>
                </span>
                <span>
                  Consignee <span className="text-foreground">{shipment.consigneeName}</span>
                </span>
                <span className="mono">Updated {formatDate(shipment.updatedAt)}</span>
              </div>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <span className="mono">{shipment.originAirportCode}</span>
              <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" />
              <span className="mono">{shipment.destinationAirportCode}</span>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}

export { QueueCard };


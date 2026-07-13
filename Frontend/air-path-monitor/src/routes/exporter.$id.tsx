import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { api } from "@/lib/api";
import type {
  ComplianceCheck,
  DangerousGoods,
  DGRiskAssessment,
  ITCHSClassification,
  MilestoneEvent,
  Shipment,
} from "@/lib/types";
import {
  formatDate,
  shipmentStatusLabel,
  shipmentStatusTone,
} from "@/lib/status";
import { StatusBadge } from "@/components/StatusBadge";
import { NotificationFeed } from "@/components/NotificationFeed";
import { MilestoneTimeline } from "@/components/MilestoneTimeline";
import {
  ClassificationPanel,
  CompliancePanel,
  DangerousGoodsPanel,
  DGRiskPanel,
} from "@/components/ShipmentPanels";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, ArrowRight } from "lucide-react";

export const Route = createFileRoute("/exporter/$id")({
  component: ExporterDetail,
});

function ExporterDetail() {
  const { id } = Route.useParams();
  const [shipment, setShipment] = useState<Shipment | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [dg, setDg] = useState<DangerousGoods | null>(null);
  const [milestones, setMilestones] = useState<MilestoneEvent[]>([]);
  const [classification, setClassification] = useState<ITCHSClassification | null>(null);
  const [checks, setChecks] = useState<ComplianceCheck[] | null>(null);
  const [risk, setRisk] = useState<DGRiskAssessment | null>(null);

  async function loadShipment() {
    try {
      const s = await api.getShipment(id);
      setShipment(s);
    } catch (e) {
      setError((e as Error).message);
    }
  }

  async function loadMilestones() {
    try {
      setMilestones(await api.listMilestones(id));
    } catch {
      /* noop */
    }
  }

  async function loadDg() {
    try {
      setDg(await api.getDangerousGoods(id));
    } catch {
      setDg(null);
    }
  }

  useEffect(() => {
    loadShipment();
    loadMilestones();
    loadDg();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  if (error) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-16 text-center">
        <div className="mono text-[10px] uppercase tracking-widest text-[color:oklch(0.78_0.22_25)]">
          Error
        </div>
        <h1 className="mt-2 text-lg font-semibold">Couldn't load shipment</h1>
        <p className="mt-1 text-sm text-muted-foreground">{error}</p>
        <div className="mt-4">
          <Link
            to="/exporter"
            className="inline-flex items-center gap-1.5 text-sm text-primary hover:underline"
          >
            <ArrowLeft className="h-4 w-4" /> Back to shipments
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1400px] px-6 py-8">
      <Link
        to="/exporter"
        className="mono inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> All shipments
      </Link>

      {!shipment ? (
        <div className="mt-4 space-y-3">
          <Skeleton className="h-24 w-full rounded-lg" />
          <div className="grid gap-4 lg:grid-cols-[1fr_360px]">
            <div className="space-y-4">
              <Skeleton className="h-40" />
              <Skeleton className="h-40" />
            </div>
            <Skeleton className="h-96" />
          </div>
        </div>
      ) : (
        <>
          <ShipmentHeader shipment={shipment} />

          <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_360px]">
            <div className="space-y-5">
              <MilestoneTimeline events={milestones} />
              <ClassificationPanel
                shipmentId={shipment.id}
                initial={classification}
                onChange={(v) => {
                  setClassification(v);
                  loadShipment();
                  loadMilestones();
                }}
              />
              <CompliancePanel
                shipmentId={shipment.id}
                initial={checks}
                onChange={(v) => {
                  setChecks(v);
                  loadShipment();
                  loadMilestones();
                }}
              />
              <DangerousGoodsPanel
                shipmentId={shipment.id}
                initial={dg}
                onChange={(v) => {
                  setDg(v);
                  loadShipment();
                }}
              />
              <DGRiskPanel
                shipmentId={shipment.id}
                enabled={Boolean(dg?.isDangerousGoods)}
                initial={risk}
                onChange={(v) => {
                  setRisk(v);
                  loadShipment();
                }}
              />
            </div>
            <aside className="lg:sticky lg:top-20 lg:h-[calc(100vh-6rem)]">
              <NotificationFeed persona="EXPORTER" />
            </aside>
          </div>
        </>
      )}
    </div>
  );
}

export function ShipmentHeader({ shipment }: { shipment: Shipment }) {
  const tone = shipmentStatusTone[shipment.status];
  return (
    <div className="mt-4 rounded-lg border bg-card p-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <span className="mono text-lg font-semibold text-foreground">
              {shipment.shipmentReference}
            </span>
            <StatusBadge tone={tone}>
              {shipmentStatusLabel[shipment.status]}
            </StatusBadge>
          </div>
          <p className="mt-1 max-w-xl text-sm text-muted-foreground">
            {shipment.productDescription}
          </p>
        </div>
        <div className="flex items-center gap-3 rounded-md border bg-surface/40 px-4 py-2">
          <div className="text-right">
            <div className="mono text-[10px] uppercase tracking-widest text-muted-foreground">
              Origin
            </div>
            <div className="mono text-lg font-semibold">
              {shipment.originAirportCode}
            </div>
          </div>
          <ArrowRight className="h-4 w-4 text-primary" />
          <div>
            <div className="mono text-[10px] uppercase tracking-widest text-muted-foreground">
              Destination
            </div>
            <div className="mono text-lg font-semibold">
              {shipment.destinationAirportCode}
            </div>
          </div>
        </div>
      </div>
      <div className="mt-4 grid gap-3 border-t pt-4 sm:grid-cols-4">
        <Meta label="Exporter" value={shipment.exporterName} />
        <Meta label="Consignee" value={shipment.consigneeName} />
        <Meta
          label="Declared value"
          mono
          value={`${shipment.currency} ${Number(shipment.declaredValue).toLocaleString()}`}
        />
        <Meta label="Updated" mono value={formatDate(shipment.updatedAt)} />
      </div>
    </div>
  );
}

function Meta({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div>
      <div className="mono text-[10px] uppercase tracking-widest text-muted-foreground">
        {label}
      </div>
      <div className={mono ? "mono mt-0.5 text-sm" : "mt-0.5 text-sm"}>{value}</div>
    </div>
  );
}

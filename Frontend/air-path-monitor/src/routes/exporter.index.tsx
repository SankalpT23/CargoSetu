import { useEffect, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { api, unwrapPage } from "@/lib/api";
import type {
  Consignee,
  CreateShipmentRequest,
  Exporter,
  Shipment,
} from "@/lib/types";
import { formatDate, shipmentStatusLabel, shipmentStatusTone, toneClasses } from "@/lib/status";
import { StatusBadge } from "@/components/StatusBadge";
import { NotificationFeed } from "@/components/NotificationFeed";
import { StatusStats } from "@/components/StatusStats";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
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
import { toast } from "sonner";
import { ArrowRight, Filter, Plane, Plus, RefreshCw, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";

export const Route = createFileRoute("/exporter/")({
  component: ExporterDashboard,
});

function ExporterDashboard() {
  const [shipments, setShipments] = useState<Shipment[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [refreshing, setRefreshing] = useState(false);

  async function load() {
    setRefreshing(true);
    try {
      const res = await api.listShipments(0, 100);
      setShipments(unwrapPage(res));
      setError(null);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setRefreshing(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const filtered = (shipments ?? []).filter((s) => {
    if (statusFilter !== "ALL" && s.status !== statusFilter) return false;
    if (q) {
      const needle = q.toLowerCase();
      return (
        s.shipmentReference.toLowerCase().includes(needle) ||
        s.consigneeName.toLowerCase().includes(needle) ||
        s.productDescription.toLowerCase().includes(needle) ||
        s.destinationAirportCode.toLowerCase().includes(needle)
      );
    }
    return true;
  });

  return (
    <div className="mx-auto max-w-[1400px] px-6 py-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="mono text-[10px] uppercase tracking-widest text-primary">
            Exporter console
          </div>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight">
            Shipments
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            File, classify and clear export shipments before handover.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={load}
            disabled={refreshing}
          >
            <RefreshCw className={cn("h-4 w-4", refreshing && "animate-spin")} />
            Refresh
          </Button>
          <CreateShipmentDialog onCreated={load} />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-4">
          <StatusStats shipments={shipments} />
          <div className="flex flex-wrap items-center gap-3 rounded-lg border bg-card px-4 py-3">
            <div className="relative flex-1 min-w-[220px]">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search reference, consignee, product…"
                className="mono h-9 pl-8"
              />
            </div>
            <div className="flex items-center gap-2">
              <Filter className="h-3.5 w-3.5 text-muted-foreground" />
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="h-9 w-[220px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All statuses</SelectItem>
                  {(Object.keys(shipmentStatusLabel) as (keyof typeof shipmentStatusLabel)[]).map(
                    (k) => (
                      <SelectItem key={k} value={k}>
                        {shipmentStatusLabel[k]}
                      </SelectItem>
                    ),
                  )}
                </SelectContent>
              </Select>
            </div>
          </div>

          {error && (
            <div className="rounded-md border border-[color:oklch(0.66_0.22_25/0.4)] bg-[color:oklch(0.66_0.22_25/0.12)] p-4 text-sm text-[color:oklch(0.82_0.22_25)]">
              Couldn't load shipments — {error}
            </div>
          )}

          {shipments === null && !error && (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-24 w-full rounded-lg" />
              ))}
            </div>
          )}

          {shipments && filtered.length === 0 && !error && (
            <EmptyShipments onRefresh={load} hasShipments={shipments.length > 0} />
          )}

          <ul className="space-y-3">
            {filtered.map((s) => (
              <ShipmentCard key={s.id} shipment={s} />
            ))}
          </ul>
        </div>

        <aside className="lg:sticky lg:top-20 lg:h-[calc(100vh-6rem)]">
          <NotificationFeed persona="EXPORTER" />
        </aside>
      </div>
    </div>
  );
}

function ShipmentCard({ shipment }: { shipment: Shipment }) {
  const tone = shipmentStatusTone[shipment.status];
  const t = toneClasses[tone];
  return (
    <li>
      <Link
        to="/exporter/$id"
        params={{ id: shipment.id }}
        className="group block overflow-hidden rounded-lg border bg-card transition-colors hover:border-primary/40"
      >
        <div className="flex">
          <div className={cn("w-1 shrink-0", t.bar)} />
          <div className="flex-1 p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-3">
                  <span className="mono text-sm font-semibold text-foreground">
                    {shipment.shipmentReference}
                  </span>
                  <StatusBadge tone={tone}>
                    {shipmentStatusLabel[shipment.status]}
                  </StatusBadge>
                </div>
                <p className="mt-1 line-clamp-1 text-sm text-muted-foreground">
                  {shipment.productDescription}
                </p>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <span className="mono text-foreground">
                  {shipment.originAirportCode}
                </span>
                <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" />
                <span className="mono text-foreground">
                  {shipment.destinationAirportCode}
                </span>
              </div>
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-muted-foreground">
              <span>
                Consignee <span className="text-foreground">{shipment.consigneeName}</span>
              </span>
              <span className="mono">
                {shipment.currency} {Number(shipment.declaredValue).toLocaleString()}
              </span>
              <span className="mono">Created {formatDate(shipment.createdAt)}</span>
            </div>
          </div>
        </div>
      </Link>
    </li>
  );
}

function EmptyShipments({
  onRefresh,
  hasShipments,
}: {
  onRefresh: () => void;
  hasShipments: boolean;
}) {
  return (
    <div className="rounded-lg border border-dashed bg-card/50 p-10 text-center">
      <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-md border bg-surface">
        <Plane className="h-5 w-5 text-muted-foreground" />
      </div>
      <h3 className="mt-3 text-sm font-semibold">
        {hasShipments ? "No shipments match your filters" : "No shipments yet"}
      </h3>
      <p className="mt-1 text-xs text-muted-foreground">
        {hasShipments
          ? "Try clearing filters or refresh to load again."
          : "Create the first shipment to kick off classification and compliance."}
      </p>
      <div className="mt-4">
        <Button size="sm" variant="outline" onClick={onRefresh}>
          <RefreshCw className="h-3.5 w-3.5" /> Refresh
        </Button>
      </div>
    </div>
  );
}

function CreateShipmentDialog({ onCreated }: { onCreated: () => void }) {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [exporters, setExporters] = useState<Exporter[]>([]);
  const [consignees, setConsignees] = useState<Consignee[]>([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState<CreateShipmentRequest>({
    exporterId: "",
    consigneeId: "",
    productDescription: "",
    declaredValue: 0,
    currency: "USD",
    originAirportCode: "BLR",
    destinationAirportCode: "FRA",
  });

  const [newExporter, setNewExporter] = useState({
    companyName: "",
    iecCode: "",
    gstin: "",
    contactEmail: "",
  });
  const [newConsignee, setNewConsignee] = useState({
    companyName: "",
    country: "",
    address: "",
  });
  const [exporterMode, setExporterMode] = useState<"select" | "create">("select");
  const [consigneeMode, setConsigneeMode] = useState<"select" | "create">("select");

  useEffect(() => {
    if (!open) return;
    setLoading(true);
    Promise.all([api.listExporters(), api.listConsignees()])
      .then(([e, c]) => {
        setExporters(e);
        setConsignees(c);
        if (e.length === 0) setExporterMode("create");
        if (c.length === 0) setConsigneeMode("create");
      })
      .catch((err) => toast.error(`Couldn't load parties — ${(err as Error).message}`))
      .finally(() => setLoading(false));
  }, [open]);

  async function submit() {
    setSubmitting(true);
    try {
      let exporterId = form.exporterId;
      if (exporterMode === "create") {
        if (!newExporter.companyName || !newExporter.iecCode) {
          toast.error("Exporter legal name and IEC code are required");
          setSubmitting(false);
          return;
        }
        const created = await api.createExporter({
          companyName: newExporter.companyName,
          iecCode: newExporter.iecCode,
          gstin: newExporter.gstin || undefined,
          contactEmail: newExporter.contactEmail || undefined,
        });
        exporterId = created.id;
      }
      let consigneeId = form.consigneeId;
      if (consigneeMode === "create") {
        if (!newConsignee.companyName || !newConsignee.country) {
          toast.error("Consignee legal name and country are required");
          setSubmitting(false);
          return;
        }
        const created = await api.createConsignee({
          companyName: newConsignee.companyName,
          country: newConsignee.country,
          address: newConsignee.address || undefined,
        });
        consigneeId = created.id;
      }
      if (!exporterId || !consigneeId) {
        toast.error("Select or create both an exporter and consignee");
        setSubmitting(false);
        return;
      }
      const shipment = await api.createShipment({
        ...form,
        exporterId,
        consigneeId,
        declaredValue: Number(form.declaredValue),
        currency: form.currency.toUpperCase(),
        originAirportCode: form.originAirportCode.toUpperCase(),
        destinationAirportCode: form.destinationAirportCode.toUpperCase(),
      });
      toast.success(`Shipment ${shipment.shipmentReference} created`);
      setOpen(false);
      onCreated();
      navigate({ to: "/exporter/$id", params: { id: shipment.id } });
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm">
          <Plus className="h-4 w-4" /> New shipment
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Create shipment</DialogTitle>
        </DialogHeader>

        <div className="grid gap-5">
          {/* Exporter */}
          <section className="rounded-md border bg-surface/40 p-4">
            <div className="mb-3 flex items-center justify-between">
              <h4 className="text-sm font-semibold">Exporter</h4>
              <ModeToggle mode={exporterMode} setMode={setExporterMode} />
            </div>
            {exporterMode === "select" ? (
              <Select
                value={form.exporterId}
                onValueChange={(v) => setForm((f) => ({ ...f, exporterId: v }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder={loading ? "Loading…" : "Select exporter"} />
                </SelectTrigger>
                <SelectContent>
                  {exporters.map((e) => (
                    <SelectItem key={e.id} value={e.id}>
                      {e.companyName}
                      <span className="mono ml-2 text-xs text-muted-foreground">
                        {e.iecCode}
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Legal name" required>
                  <Input
                    value={newExporter.companyName}
                    onChange={(e) =>
                      setNewExporter((n) => ({ ...n, companyName: e.target.value }))
                    }
                  />
                </Field>
                <Field label="IEC code" required>
                  <Input
                    className="mono"
                    value={newExporter.iecCode}
                    onChange={(e) =>
                      setNewExporter((n) => ({ ...n, iecCode: e.target.value }))
                    }
                  />
                </Field>
                <Field label="GSTIN">
                  <Input
                    className="mono"
                    value={newExporter.gstin}
                    onChange={(e) =>
                      setNewExporter((n) => ({ ...n, gstin: e.target.value }))
                    }
                  />
                </Field>
                <Field label="Contact email">
                  <Input
                    type="email"
                    value={newExporter.contactEmail}
                    onChange={(e) =>
                      setNewExporter((n) => ({ ...n, contactEmail: e.target.value }))
                    }
                  />
                </Field>
              </div>
            )}
          </section>

          {/* Consignee */}
          <section className="rounded-md border bg-surface/40 p-4">
            <div className="mb-3 flex items-center justify-between">
              <h4 className="text-sm font-semibold">Consignee</h4>
              <ModeToggle mode={consigneeMode} setMode={setConsigneeMode} />
            </div>
            {consigneeMode === "select" ? (
              <Select
                value={form.consigneeId}
                onValueChange={(v) => setForm((f) => ({ ...f, consigneeId: v }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder={loading ? "Loading…" : "Select consignee"} />
                </SelectTrigger>
                <SelectContent>
                  {consignees.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.companyName}
                      <span className="ml-2 text-xs text-muted-foreground">
                        {c.country}
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Legal name" required>
                  <Input
                    value={newConsignee.companyName}
                    onChange={(e) =>
                      setNewConsignee((n) => ({ ...n, companyName: e.target.value }))
                    }
                  />
                </Field>
                <Field label="Country" required>
                  <Input
                    value={newConsignee.country}
                    onChange={(e) =>
                      setNewConsignee((n) => ({ ...n, country: e.target.value }))
                    }
                  />
                </Field>
                <Field label="Address" className="sm:col-span-2">
                  <Input
                    value={newConsignee.address}
                    onChange={(e) =>
                      setNewConsignee((n) => ({ ...n, address: e.target.value }))
                    }
                  />
                </Field>
              </div>
            )}
          </section>

          {/* Shipment */}
          <section className="rounded-md border bg-surface/40 p-4">
            <h4 className="mb-3 text-sm font-semibold">Shipment</h4>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Product description" className="sm:col-span-2" required>
                <Textarea
                  value={form.productDescription}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, productDescription: e.target.value }))
                  }
                  placeholder="e.g. Lithium-ion battery packs, 18650 cells, 2600mAh, palletised"
                  rows={2}
                />
              </Field>
              <Field label="Declared value" required>
                <Input
                  type="number"
                  className="mono"
                  value={form.declaredValue || ""}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      declaredValue: Number(e.target.value),
                    }))
                  }
                />
              </Field>
              <Field label="Currency">
                <Input
                  className="mono uppercase"
                  maxLength={3}
                  value={form.currency}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, currency: e.target.value }))
                  }
                />
              </Field>
              <Field label="Origin (IATA)">
                <Input
                  className="mono uppercase"
                  maxLength={3}
                  value={form.originAirportCode}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, originAirportCode: e.target.value }))
                  }
                />
              </Field>
              <Field label="Destination (IATA)">
                <Input
                  className="mono uppercase"
                  maxLength={3}
                  value={form.destinationAirportCode}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      destinationAirportCode: e.target.value,
                    }))
                  }
                />
              </Field>
            </div>
          </section>
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button onClick={submit} disabled={submitting}>
            {submitting ? "Creating…" : "Create shipment"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function ModeToggle({
  mode,
  setMode,
}: {
  mode: "select" | "create";
  setMode: (m: "select" | "create") => void;
}) {
  return (
    <div className="flex items-center gap-1 rounded-md border bg-background p-0.5">
      {(["select", "create"] as const).map((m) => (
        <button
          key={m}
          type="button"
          onClick={() => setMode(m)}
          className={cn(
            "rounded px-2 py-0.5 text-[11px] font-medium capitalize transition-colors",
            mode === m
              ? "bg-primary text-primary-foreground"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          {m}
        </button>
      ))}
    </div>
  );
}

function Field({
  label,
  required,
  children,
  className,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <Label className="text-xs text-muted-foreground">
        {label}
        {required && <span className="ml-1 text-[color:oklch(0.78_0.22_25)]">*</span>}
      </Label>
      {children}
    </div>
  );
}

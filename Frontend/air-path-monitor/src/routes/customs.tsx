import { useEffect, useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { api, unwrapPage } from "@/lib/api";
import type {
  LedgerEntry,
  LedgerVerificationResult,
  PersonaNotification,
  Shipment,
} from "@/lib/types";
import { formatDate, shortHash, toneClasses } from "@/lib/status";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import {
  AlertTriangle,
  ChevronDown,
  Filter,
  Link2,
  Radio,
  ShieldCheck,
} from "lucide-react";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/customs")({
  component: CustomsView,
});

function CustomsView() {
  return (
    <div className="mx-auto max-w-[1400px] px-6 py-8">
      <div className="mb-6">
        <div className="mono text-[10px] uppercase tracking-widest text-primary">
          Customs / Regulator
        </div>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight">
          Audit console
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Read-only visibility of every milestone across shipments, plus
          tamper-evidence verification of the shipment ledger.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
        <AuditLog />
        <LedgerVerifier />
      </div>
    </div>
  );
}

function AuditLog() {
  const [items, setItems] = useState<PersonaNotification[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<"ALL" | "EXCEPTIONS">("ALL");

  useEffect(() => {
    let cancelled = false;
    async function poll() {
      try {
        const data = await api.listNotifications("CUSTOMS");
        if (!cancelled) {
          setItems(data);
          setError(null);
        }
      } catch (e) {
        if (!cancelled) setError((e as Error).message);
      }
    }
    poll();
    const t = window.setInterval(poll, 4000);
    return () => {
      cancelled = true;
      window.clearInterval(t);
    };
  }, []);

  const filtered = useMemo(() => {
    if (filter === "ALL") return items;
    return items.filter((n) => /exception|EXC|blocked|failed/i.test(n.message));
  }, [items, filter]);

  return (
    <section className="flex h-[calc(100vh-14rem)] min-h-[540px] flex-col rounded-lg border bg-card">
      <header className="flex items-center justify-between border-b px-5 py-3">
        <div className="flex items-center gap-2.5">
          <div className="relative flex h-4 w-4 items-center justify-center">
            <span className="absolute inline-flex h-2.5 w-2.5 animate-ping rounded-full bg-primary opacity-60" />
            <Radio className="relative h-4 w-4 text-primary" />
          </div>
          <div>
            <h2 className="text-sm font-semibold">Live audit feed</h2>
            <p className="text-[11px] text-muted-foreground">
              All milestones across shipments · polling 4s
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <Filter className="h-3.5 w-3.5 text-muted-foreground" />
          <Select value={filter} onValueChange={(v) => setFilter(v as typeof filter)}>
            <SelectTrigger className="h-8 w-[170px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All events</SelectItem>
              <SelectItem value="EXCEPTIONS">Exceptions only</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </header>
      <div className="flex-1 overflow-auto">
        {error && (
          <div className="m-4 rounded-md border border-[color:oklch(0.66_0.22_25/0.4)] bg-[color:oklch(0.66_0.22_25/0.12)] p-3 text-xs text-[color:oklch(0.82_0.22_25)]">
            {error}
          </div>
        )}
        {!error && filtered.length === 0 && (
          <div className="px-6 py-16 text-center text-xs text-muted-foreground">
            No events yet. Milestones fired anywhere in the platform will stream
            in here.
          </div>
        )}
        <ol className="divide-y divide-border">
          {filtered.map((n, i) => {
            const isExc = /exception|EXC|blocked|failed/i.test(n.message);
            const tone = isExc ? toneClasses.danger : toneClasses.info;
            return (
              <li key={`${n.shipmentId}-${n.receivedAt}-${i}`} className="flex gap-3 px-5 py-3">
                <span className={cn("mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full", tone.dot)} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-3">
                    <span className="mono text-xs font-semibold text-primary">
                      {n.shipmentReference}
                    </span>
                    <span className="mono shrink-0 text-[10px] text-muted-foreground">
                      {formatDate(n.receivedAt)}
                    </span>
                  </div>
                  <p className="mt-0.5 text-sm text-foreground">{n.message}</p>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

function LedgerVerifier() {
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [selected, setSelected] = useState<string>("");
  const [query, setQuery] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [result, setResult] = useState<LedgerVerificationResult | null>(null);
  const [entries, setEntries] = useState<LedgerEntry[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .listShipments(0, 100)
      .then((r) => setShipments(unwrapPage(r)))
      .catch(() => setShipments([]));
  }, []);

  async function verify(id?: string) {
    const target = id ?? selected ?? query;
    if (!target) {
      toast.error("Pick a shipment or paste its ID");
      return;
    }
    setVerifying(true);
    setError(null);
    setResult(null);
    setEntries(null);
    try {
      const [r, e] = await Promise.all([
        api.verifyLedger(target),
        api.getLedger(target),
      ]);
      setResult(r);
      setEntries(e);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setVerifying(false);
    }
  }

  return (
    <section className="rounded-lg border bg-card">
      <header className="flex items-center gap-2.5 border-b px-5 py-3">
        <ShieldCheck className="h-4 w-4 text-primary" />
        <div>
          <h2 className="text-sm font-semibold">Ledger verification</h2>
          <p className="text-[11px] text-muted-foreground">
            Tamper-evident hash chain per shipment
          </p>
        </div>
      </header>

      <div className="space-y-3 border-b p-5">
        <div className="grid gap-2 sm:grid-cols-[1fr_auto]">
          <Select
            value={selected}
            onValueChange={(v) => {
              setSelected(v);
              setQuery("");
            }}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select shipment…" />
            </SelectTrigger>
            <SelectContent>
              {shipments.map((s) => (
                <SelectItem key={s.id} value={s.id}>
                  <span className="mono">{s.shipmentReference}</span>
                  <span className="ml-2 text-xs text-muted-foreground">
                    {s.consigneeName}
                  </span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button onClick={() => verify()} disabled={verifying}>
            {verifying ? "Verifying…" : "Verify"}
          </Button>
        </div>
        <div className="flex items-center gap-2">
          <div className="mono text-[10px] uppercase tracking-widest text-muted-foreground">
            or ID
          </div>
          <Input
            className="mono h-8 text-xs"
            placeholder="paste shipment UUID"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelected("");
            }}
          />
        </div>
      </div>

      <div className="p-5">
        {error && (
          <div className="rounded-md border border-[color:oklch(0.66_0.22_25/0.4)] bg-[color:oklch(0.66_0.22_25/0.12)] p-3 text-xs text-[color:oklch(0.82_0.22_25)]">
            {error}
          </div>
        )}
        {!result && !error && !verifying && (
          <div className="rounded-md border border-dashed bg-surface/30 p-6 text-center text-xs text-muted-foreground">
            Pick a shipment to verify its ledger chain.
          </div>
        )}
        {verifying && (
          <div className="space-y-2">
            <Skeleton className="h-16" />
            <Skeleton className="h-12" />
            <Skeleton className="h-12" />
          </div>
        )}
        {result && <VerificationResultView result={result} />}
        {entries && entries.length > 0 && <LedgerChain entries={entries} broken={result?.firstBrokenEntryIndex ?? null} />}
      </div>
    </section>
  );
}

function VerificationResultView({ result }: { result: LedgerVerificationResult }) {
  const tone = result.valid ? toneClasses.success : toneClasses.danger;
  return (
    <div
      className={cn(
        "flex items-center gap-3 rounded-lg border p-4",
        tone.border,
        tone.bg,
      )}
    >
      {result.valid ? (
        <ShieldCheck className={cn("h-6 w-6", tone.text)} />
      ) : (
        <AlertTriangle className={cn("h-6 w-6", tone.text)} />
      )}
      <div className="flex-1">
        <div className={cn("mono text-[10px] uppercase tracking-widest", tone.text)}>
          {result.valid ? "Chain valid" : "Chain broken"}
        </div>
        <div className={cn("text-sm font-semibold", tone.text)}>
          {result.message}
        </div>
        <div className="mono mt-1 text-[11px] text-muted-foreground">
          {result.totalEntries} entries
          {result.firstBrokenEntryIndex !== null &&
            ` · first break at index ${result.firstBrokenEntryIndex}`}
        </div>
      </div>
    </div>
  );
}

function LedgerChain({
  entries,
  broken,
}: {
  entries: LedgerEntry[];
  broken: number | null;
}) {
  return (
    <div className="mt-5">
      <div className="mono mb-2 text-[10px] uppercase tracking-widest text-muted-foreground">
        Hash chain · {entries.length} entries
      </div>
      <ol className="space-y-2">
        {entries.map((e, idx) => (
          <LedgerBlock
            key={e.id}
            entry={e}
            index={idx}
            isBroken={broken !== null && idx >= broken}
          />
        ))}
      </ol>
    </div>
  );
}

function LedgerBlock({
  entry,
  index,
  isBroken,
}: {
  entry: LedgerEntry;
  index: number;
  isBroken: boolean;
}) {
  const [open, setOpen] = useState(false);
  const tone = isBroken ? toneClasses.danger : toneClasses.info;
  return (
    <li
      className={cn(
        "overflow-hidden rounded-md border",
        isBroken ? tone.border : "border-border",
      )}
    >
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center gap-3 px-3 py-2.5 text-left hover:bg-white/[0.02]"
      >
        <span className="mono w-6 text-center text-[10px] text-muted-foreground">
          {String(index).padStart(2, "0")}
        </span>
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className={cn("mono text-[10px] uppercase tracking-widest", tone.text)}>
              {entry.entryType}
            </span>
            <span className="mono flex min-w-0 flex-1 flex-wrap items-center gap-1 text-[11px] text-muted-foreground">
              <span>{shortHash(entry.previousHash)}</span>
              <Link2 className="h-3 w-3 shrink-0" />
              <span className={cn("font-semibold", tone.text)}>
                {shortHash(entry.currentHash)}
              </span>
            </span>
          </div>
          <span className="mono text-[10px] text-muted-foreground">
            {formatDate(entry.createdAt)}
          </span>
        </div>
        <ChevronDown
          className={cn("h-4 w-4 text-muted-foreground transition-transform", open && "rotate-180")}
        />
      </button>
      {open && (
        <div className="border-t bg-background/40 px-3 py-3">
          <div className="mono mb-1 text-[10px] uppercase tracking-widest text-muted-foreground">
            payload
          </div>
          <pre className="mono max-h-64 overflow-auto whitespace-pre-wrap break-words rounded bg-black/40 p-3 text-[11px] text-foreground">
            {tryPretty(entry.payload)}
          </pre>
          <div className="mono mt-3 grid grid-cols-1 gap-4 text-[10px] text-muted-foreground sm:grid-cols-2">
            <div className="min-w-0">
              <div className="mb-0.5 uppercase tracking-widest opacity-60">previous</div>
              <div className="break-all text-foreground">{entry.previousHash || "—"}</div>
            </div>
            <div className="min-w-0">
              <div className="mb-0.5 uppercase tracking-widest opacity-60">current</div>
              <div className={cn("break-all font-semibold", tone.text)}>{entry.currentHash}</div>
            </div>
          </div>
        </div>
      )}
    </li>
  );
}

function tryPretty(payload: string): string {
  try {
    return JSON.stringify(JSON.parse(payload), null, 2);
  } catch {
    return payload;
  }
}

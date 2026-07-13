import type { Shipment, ShipmentStatus } from "@/lib/types";
import { shipmentStatusLabel, shipmentStatusTone, toneClasses } from "@/lib/status";
import { cn } from "@/lib/utils";

export function StatusStats({
  shipments,
  className,
}: {
  shipments: Shipment[] | null;
  className?: string;
}) {
  const counts = new Map<ShipmentStatus, number>();
  for (const s of shipments ?? []) {
    counts.set(s.status, (counts.get(s.status) ?? 0) + 1);
  }
  const entries = Array.from(counts.entries()).sort((a, b) => b[1] - a[1]);
  const total = shipments?.length ?? 0;

  return (
    <div
      className={cn(
        "flex flex-wrap items-center gap-x-4 gap-y-2 rounded-lg border bg-card px-4 py-2.5 text-xs",
        className,
      )}
    >
      <div className="mono flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-muted-foreground">
        <span>Total</span>
        <span className="text-foreground text-sm font-semibold normal-case tracking-normal">
          {total}
        </span>
      </div>
      {entries.length === 0 && (
        <span className="text-muted-foreground">No shipments yet</span>
      )}
      {entries.map(([status, n], i) => {
        const tone = shipmentStatusTone[status];
        const t = toneClasses[tone];
        return (
          <div key={status} className="flex items-center gap-2">
            {i > 0 && <span className="text-muted-foreground/40">·</span>}
            <span className={cn("h-1.5 w-1.5 rounded-full", t.dot)} />
            <span className="mono text-sm font-semibold text-foreground">{n}</span>
            <span className={cn("text-xs", t.text)}>
              {shipmentStatusLabel[status].toLowerCase()}
            </span>
          </div>
        );
      })}
    </div>
  );
}

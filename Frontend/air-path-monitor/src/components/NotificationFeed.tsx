import { useEffect, useRef, useState } from "react";
import { api } from "@/lib/api";
import { formatDate } from "@/lib/status";
import type { Persona, PersonaNotification } from "@/lib/types";
import { Bell } from "lucide-react";

export function NotificationFeed({
  persona,
  intervalMs = 4000,
}: {
  persona: Persona;
  intervalMs?: number;
}) {
  const [items, setItems] = useState<PersonaNotification[]>([]);
  const [error, setError] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function poll() {
      try {
        const data = await api.listNotifications(persona);
        if (!cancelled) {
          setItems(data);
          setError(null);
        }
      } catch (e) {
        if (!cancelled) setError((e as Error).message);
      }
    }
    poll();
    timerRef.current = window.setInterval(poll, intervalMs);
    return () => {
      cancelled = true;
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, [persona, intervalMs]);

  return (
    <div className="flex h-full flex-col rounded-lg border bg-card">
      <div className="flex items-center justify-between border-b px-4 py-3">
        <div className="flex items-center gap-2">
          <div className="relative">
            <Bell className="h-4 w-4 text-primary" />
            <span className="absolute -right-0.5 -top-0.5 h-1.5 w-1.5 rounded-full bg-primary" />
          </div>
          <h3 className="text-sm font-semibold">Live feed</h3>
          <span className="mono text-[10px] uppercase tracking-widest text-muted-foreground">
            polling · {Math.round(intervalMs / 1000)}s
          </span>
        </div>
      </div>
      <div className="flex-1 overflow-auto">
        {error && (
          <div className="px-4 py-3 text-xs text-[color:oklch(0.78_0.22_25)]">
            {error}
          </div>
        )}
        {!error && items.length === 0 && (
          <div className="px-4 py-10 text-center text-xs text-muted-foreground">
            No notifications yet. Actions taken on this shipment will appear
            here in real time.
          </div>
        )}
        <ul className="divide-y divide-border">
          {items.map((n, i) => (
            <li key={`${n.shipmentId}-${n.receivedAt}-${i}`} className="px-4 py-3">
              <div className="flex items-start justify-between gap-3">
                <p className="text-sm text-foreground">{n.message}</p>
                <span className="mono shrink-0 text-[10px] text-muted-foreground">
                  {formatDate(n.receivedAt)}
                </span>
              </div>
              <div className="mono mt-1 text-[11px] text-primary">
                {n.shipmentReference}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

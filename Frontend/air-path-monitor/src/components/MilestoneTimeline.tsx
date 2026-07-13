import type { MilestoneCode, MilestoneEvent } from "@/lib/types";
import { formatDate, milestoneLabel } from "@/lib/status";
import { AlertTriangle, Check, Circle } from "lucide-react";
import { cn } from "@/lib/utils";

const ORDER: MilestoneCode[] = ["DCC", "DGV", "RFC"];

export function MilestoneTimeline({ events }: { events: MilestoneEvent[] }) {
  const byCode = new Map<MilestoneCode, MilestoneEvent>();
  events.forEach((e) => byCode.set(e.code, e));
  const exception = byCode.get("EXC");

  return (
    <div className="rounded-lg border bg-card p-5">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
          Milestone timeline
        </h3>
        {exception && (
          <span className="inline-flex items-center gap-1.5 rounded-md border border-[color:oklch(0.66_0.22_25/0.4)] bg-[color:oklch(0.66_0.22_25/0.16)] px-2 py-0.5 text-xs font-medium text-[color:oklch(0.78_0.22_25)]">
            <AlertTriangle className="h-3 w-3" /> Exception raised
          </span>
        )}
      </div>

      <ol className="relative flex items-start justify-between gap-2">
        {ORDER.map((code, idx) => {
          const evt = byCode.get(code);
          const done = Boolean(evt);
          const nextDone = Boolean(byCode.get(ORDER[idx + 1]));
          return (
            <li key={code} className="relative flex flex-1 flex-col items-center">
              {idx < ORDER.length - 1 && (
                <span
                  className={cn(
                    "absolute left-1/2 top-4 h-0.5 w-full",
                    nextDone
                      ? "bg-[color:oklch(0.72_0.16_155)]"
                      : "bg-border",
                  )}
                />
              )}
              <span
                className={cn(
                  "relative z-10 flex h-8 w-8 items-center justify-center rounded-full border-2",
                  done
                    ? "border-[color:oklch(0.72_0.16_155)] bg-[color:oklch(0.72_0.16_155/0.2)] text-[color:oklch(0.82_0.16_155)]"
                    : "border-border bg-background text-muted-foreground",
                )}
              >
                {done ? <Check className="h-4 w-4" /> : <Circle className="h-3 w-3" />}
              </span>
              <div className="mt-2 text-center">
                <div className="mono text-xs font-semibold">{code}</div>
                <div className="text-[11px] text-muted-foreground">
                  {milestoneLabel[code]}
                </div>
                {evt && (
                  <div className="mono mt-0.5 text-[10px] text-muted-foreground">
                    {formatDate(evt.occurredAt)}
                  </div>
                )}
              </div>
            </li>
          );
        })}
      </ol>

      {exception && (
        <div className="mt-5 rounded-md border border-[color:oklch(0.66_0.22_25/0.35)] bg-[color:oklch(0.66_0.22_25/0.1)] p-3">
          <div className="mono text-[10px] uppercase tracking-widest text-[color:oklch(0.78_0.22_25)]">
            EXC · {formatDate(exception.occurredAt)} · by {exception.triggeredBy}
          </div>
          <p className="mt-1 text-sm text-foreground">
            {exception.exceptionReason ?? "No reason provided"}
          </p>
        </div>
      )}
    </div>
  );
}

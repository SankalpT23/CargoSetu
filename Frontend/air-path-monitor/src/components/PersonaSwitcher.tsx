import { useEffect } from "react";
import { useNavigate, useRouterState } from "@tanstack/react-router";
import { personaLabel, personaRoute, usePersona } from "@/lib/persona";
import type { Persona } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Briefcase, Plane, ShieldCheck } from "lucide-react";

const PERSONAS: { id: Persona; icon: React.ElementType }[] = [
  { id: "EXPORTER", icon: Briefcase },
  { id: "AIRLINE_GHA", icon: Plane },
  { id: "CUSTOMS", icon: ShieldCheck },
];

export function PersonaSwitcher({ compact = false }: { compact?: boolean }) {
  const { persona, setPersona, hydrated } = usePersona();
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  function pick(p: Persona) {
    setPersona(p);
    // Always jump to the picked persona's dashboard so the switch is visible.
    if (pathname !== personaRoute[p]) {
      navigate({ to: personaRoute[p] });
    }
  }

  useEffect(() => {
    if (pathname.startsWith("/exporter") && persona !== "EXPORTER") setPersona("EXPORTER");
    else if (pathname.startsWith("/airline") && persona !== "AIRLINE_GHA") setPersona("AIRLINE_GHA");
    else if (pathname.startsWith("/customs") && persona !== "CUSTOMS") setPersona("CUSTOMS");
  }, [pathname, persona, setPersona]);

  if (!hydrated) {
    return (
      <div
        className={cn(
          "flex items-center gap-1 rounded-md border bg-surface p-1",
          compact ? "h-9" : "h-10",
        )}
      />
    );
  }

  return (
    <div className="flex items-center gap-2">
      {!compact && (
        <span className="mono text-[10px] uppercase tracking-widest text-muted-foreground">
          Viewing as
        </span>
      )}
      <div
        role="tablist"
        className="flex items-center gap-1 rounded-md border bg-surface p-1"
      >
        {PERSONAS.map(({ id, icon: Icon }) => {
          const active = persona === id;
          return (
            <button
              key={id}
              role="tab"
              aria-selected={active}
              onClick={() => pick(id)}
              className={cn(
                "flex items-center gap-1.5 rounded px-2.5 py-1.5 text-xs font-medium transition-colors",
                active
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-white/5 hover:text-foreground",
              )}
            >
              <Icon className="h-3.5 w-3.5" />
              {personaLabel[id]}
            </button>
          );
        })}
      </div>
    </div>
  );
}

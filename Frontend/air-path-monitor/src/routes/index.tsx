import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { personaLabel, personaRoute, usePersona } from "@/lib/persona";
import { PersonaSwitcher } from "@/components/PersonaSwitcher";
import type { Persona } from "@/lib/types";
import { ArrowRight, Boxes, Plane, ShieldCheck, Sparkles, LinkIcon } from "lucide-react";

export const Route = createFileRoute("/")({
  component: Landing,
});

const PERSONA_CARDS: {
  id: Persona;
  headline: string;
  body: string;
  icon: React.ElementType;
}[] = [
  {
    id: "EXPORTER",
    headline: "File shipments, clear compliance",
    body: "AI-classified against India's ITC-HS schedule with DGFT, SCOMET and sanctions checks before goods leave the warehouse.",
    icon: Boxes,
  },
  {
    id: "AIRLINE_GHA",
    headline: "Accept cargo with confidence",
    body: "Triaged queue with AI dangerous-goods risk scoring surfaced first, and one-click DCC / DGV / RFC milestones.",
    icon: Plane,
  },
  {
    id: "CUSTOMS",
    headline: "Audit the entire chain",
    body: "Read-only live feed of every milestone plus a tamper-evident hash-chained ledger you can verify on demand.",
    icon: ShieldCheck,
  },
];

function Landing() {
  const { setPersona } = usePersona();
  const navigate = useNavigate();

  function enter(p: Persona) {
    setPersona(p);
    navigate({ to: personaRoute[p] });
  }

  return (
    <div className="relative overflow-hidden">
      {/* Living 3D-feeling background */}
      <div className="pointer-events-none absolute inset-0">
        <div className="aurora-bg" />
        <div
          className="floating-orb"
          style={{
            top: "12%",
            left: "8%",
            width: "18rem",
            height: "18rem",
            background:
              "radial-gradient(circle, oklch(0.72 0.16 230 / 0.35), transparent 70%)",
            animationDelay: "0s",
          }}
        />
        <div
          className="floating-orb"
          style={{
            top: "40%",
            right: "6%",
            width: "22rem",
            height: "22rem",
            background:
              "radial-gradient(circle, oklch(0.66 0.20 300 / 0.28), transparent 70%)",
            animationDelay: "-6s",
          }}
        />
        <div
          className="floating-orb"
          style={{
            bottom: "8%",
            left: "30%",
            width: "16rem",
            height: "16rem",
            background:
              "radial-gradient(circle, oklch(0.72 0.16 155 / 0.25), transparent 70%)",
            animationDelay: "-3s",
          }}
        />
        <div className="grid-bg absolute inset-0 opacity-30 [mask-image:radial-gradient(ellipse_at_top,black_20%,transparent_70%)]" />
        <div className="scan-line" />
      </div>

      <section className="relative mx-auto max-w-[1400px] px-6 pb-16 pt-20">
        <div className="mx-auto max-w-3xl text-center">
          <div className="mono inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-[11px] uppercase tracking-widest text-primary">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-75" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-primary" />
            </span>
            Live operations console
          </div>
          <h1 className="mt-6 text-4xl font-semibold tracking-tight text-foreground sm:text-6xl">
            Cross-border cargo,{" "}
            <span className="text-primary">cleared with intelligence.</span>
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base text-muted-foreground sm:text-lg">
            SetuCargo unifies India's air cargo pipeline — from ITC-HS
            classification and DGFT clearance to airport acceptance and a
            tamper-proof ledger — across three roles that would normally never
            see each other's status.
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-4">
            <span className="mono text-[10px] uppercase tracking-widest text-muted-foreground">
              Pick a vantage point
            </span>
            <PersonaSwitcher compact />
          </div>
        </div>

        <div className="mt-16 grid gap-4 md:grid-cols-3">
          {PERSONA_CARDS.map(({ id, headline, body, icon: Icon }) => (
            <button
              key={id}
              onClick={() => enter(id)}
              className="group relative overflow-hidden rounded-xl border border-border bg-card/70 p-6 text-left backdrop-blur transition-all hover:border-primary/40 hover:bg-surface-elevated"
            >
              <div className="flex items-center justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-surface text-primary transition-colors group-hover:border-primary/40 group-hover:bg-primary/10">
                  <Icon className="h-5 w-5" />
                </div>
                <span className="mono text-[10px] uppercase tracking-widest text-muted-foreground">
                  {personaLabel[id]}
                </span>
              </div>
              <h3 className="mt-4 text-lg font-semibold text-foreground">
                {headline}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {body}
              </p>
              <div className="mono mt-5 inline-flex items-center gap-1.5 text-xs font-medium text-primary">
                Open console
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </div>
            </button>
          ))}
        </div>

        <div className="mt-16 grid gap-4 md:grid-cols-3">
          <Capability
            icon={Sparkles}
            title="AI classification"
            body="LLM-backed ITC-HS classification with a confidence signal and reasoning trail per shipment."
          />
          <Capability
            icon={ShieldCheck}
            title="DG risk engine"
            body="Dangerous-goods declarations are scored LOW / MEDIUM / HIGH / CRITICAL with identified gaps and actions."
          />
          <Capability
            icon={LinkIcon}
            title="Hash-chained ledger"
            body="Every classification, check and milestone is appended to a verifiable chain. Tampering is instantly detectable."
          />
        </div>

        <div className="mt-14 flex flex-col items-center gap-3 text-center">
          <div className="mono text-[10px] uppercase tracking-widest text-muted-foreground">
            Deep link
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <Link
              to="/exporter"
              className="mono rounded-md border border-border bg-surface px-3 py-1.5 text-xs text-muted-foreground hover:text-foreground"
            >
              /exporter
            </Link>
            <Link
              to="/airline"
              className="mono rounded-md border border-border bg-surface px-3 py-1.5 text-xs text-muted-foreground hover:text-foreground"
            >
              /airline
            </Link>
            <Link
              to="/customs"
              className="mono rounded-md border border-border bg-surface px-3 py-1.5 text-xs text-muted-foreground hover:text-foreground"
            >
              /customs
            </Link>
          </div>
        </div>
      </section>

      {/* Footer with shipment flow diagram */}
      <footer className="relative border-t border-border/60 bg-background/60 backdrop-blur">
        <div className="mx-auto max-w-[1400px] px-6 py-12">
          <div className="flex flex-col items-center gap-6">
            <div className="mono text-[11px] uppercase tracking-[0.35em] text-muted-foreground">
              Shipment flow
            </div>
            <div className="w-full overflow-x-auto overflow-y-visible rounded-xl bg-transparent p-6 pb-24">
              <div className="flex flex-nowrap items-center justify-center gap-4 min-w-max">
                {/* 1. Create Shipment */}
                <div className="flex flex-col items-center justify-center rounded border border-sky-500 bg-surface/80 px-5 py-3 min-w-[160px] shadow-sm">
                  <div className="font-semibold text-sky-400">Create Shipment</div>
                  <div className="text-sm text-muted-foreground mt-0.5">Exporter</div>
                </div>
                
                <ArrowRight className="h-5 w-5 text-muted-foreground shrink-0" />
                
                {/* 2. AI Classification */}
                <div className="flex flex-col items-center justify-center rounded border border-purple-500 bg-surface/80 px-5 py-3 min-w-[160px] shadow-sm">
                  <div className="font-semibold text-purple-400">AI Classification</div>
                  <div className="text-sm text-muted-foreground mt-0.5">AI Engine</div>
                </div>
                
                <ArrowRight className="h-5 w-5 text-muted-foreground shrink-0" />
                
                {/* 3. Compliance Check + Ledger Verify (Absolute below) */}
                <div className="relative flex flex-col items-center justify-center">
                  <div className="flex flex-col items-center justify-center rounded border border-amber-500 bg-surface/80 px-5 py-3 min-w-[160px] shadow-sm">
                    <div className="font-semibold text-amber-400">Compliance Check</div>
                    <div className="text-sm text-muted-foreground mt-0.5">DGFT/SCOMET</div>
                  </div>
                  <div className="absolute top-[100%] mt-4 flex flex-col items-center justify-center rounded border border-fuchsia-500 bg-surface/80 px-5 py-3 min-w-[160px] shadow-sm">
                    <div className="font-semibold text-fuchsia-400">Ledger Verify</div>
                    <div className="text-sm text-muted-foreground mt-0.5">Customs</div>
                  </div>
                </div>
                
                <ArrowRight className="h-5 w-5 text-muted-foreground shrink-0" />
                
                {/* 4. DG Risk Scoring */}
                <div className="flex flex-col items-center justify-center rounded border border-orange-500 bg-surface/80 px-5 py-3 min-w-[160px] shadow-sm">
                  <div className="font-semibold text-orange-400">DG Risk Scoring</div>
                  <div className="text-sm text-muted-foreground mt-0.5">AI Engine</div>
                </div>
                
                <ArrowRight className="h-5 w-5 text-muted-foreground shrink-0" />
                
                {/* 5. Cargo Acceptance */}
                <div className="flex flex-col items-center justify-center rounded border border-emerald-500 bg-surface/80 px-5 py-3 min-w-[160px] shadow-sm">
                  <div className="font-semibold text-emerald-400">Cargo Acceptance</div>
                  <div className="text-sm text-muted-foreground mt-0.5">Airline/GHA</div>
                </div>
                
                <ArrowRight className="h-5 w-5 text-muted-foreground shrink-0" />
              </div>
            </div>
            <div className="mono text-[10px] uppercase tracking-widest text-muted-foreground">
              © SetuCargo · Operations console
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

function Capability({
  icon: Icon,
  title,
  body,
}: {
  icon: React.ElementType;
  title: string;
  body: string;
}) {
  return (
    <div className="rounded-xl border border-border bg-card/50 p-5 backdrop-blur">
      <div className="flex items-center gap-2.5">
        <Icon className="h-4 w-4 text-primary" />
        <h4 className="text-sm font-semibold">{title}</h4>
      </div>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        {body}
      </p>
    </div>
  );
}

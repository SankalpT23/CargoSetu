import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import type { Persona } from "./types";

const KEY = "setucargo.persona";

interface Ctx {
  persona: Persona;
  setPersona: (p: Persona) => void;
  hydrated: boolean;
}

const PersonaContext = createContext<Ctx | null>(null);

export function PersonaProvider({ children }: { children: ReactNode }) {
  const [persona, setPersonaState] = useState<Persona>("EXPORTER");
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(KEY) as Persona | null;
      if (saved === "EXPORTER" || saved === "AIRLINE_GHA" || saved === "CUSTOMS") {
        setPersonaState(saved);
      }
    } catch {
      /* noop */
    }
    setHydrated(true);
  }, []);

  const setPersona = useCallback((p: Persona) => {
    setPersonaState(p);
    try {
      localStorage.setItem(KEY, p);
    } catch {
      /* noop */
    }
  }, []);

  return (
    <PersonaContext.Provider value={{ persona, setPersona, hydrated }}>
      {children}
    </PersonaContext.Provider>
  );
}

export function usePersona(): Ctx {
  const c = useContext(PersonaContext);
  if (!c) throw new Error("usePersona must be used within PersonaProvider");
  return c;
}

export const personaLabel: Record<Persona, string> = {
  EXPORTER: "Exporter",
  AIRLINE_GHA: "Airline / GHA",
  CUSTOMS: "Customs",
};

export const personaRoute: Record<Persona, string> = {
  EXPORTER: "/exporter",
  AIRLINE_GHA: "/airline",
  CUSTOMS: "/customs",
};

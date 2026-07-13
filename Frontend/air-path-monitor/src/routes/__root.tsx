import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { PersonaProvider } from "@/lib/persona";
import { PersonaSwitcher } from "@/components/PersonaSwitcher";
import { Toaster } from "@/components/ui/sonner";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <div className="mono text-xs uppercase tracking-widest text-muted-foreground">
          SetuCargo · 404
        </div>
        <h1 className="mt-3 text-6xl font-bold text-foreground">Not found</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          This route isn't part of the operations console.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:opacity-90"
          >
            Back to home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  const router = useRouter();

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <div className="mono text-xs uppercase tracking-widest text-[color:oklch(0.78_0.22_25)]">
          Runtime error
        </div>
        <h1 className="mt-3 text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong. The backend may be unreachable — check the
          Spring Boot service on the configured VITE_API_BASE_URL.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:opacity-90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "SetuCargo — Cross-Border Export Compliance & Cargo Acceptance" },
      {
        name: "description",
        content:
          "AI-powered export compliance and airport cargo acceptance for India's air cargo ecosystem — ITC-HS classification, DG risk, and a tamper-proof shipment ledger.",
      },
      { property: "og:title", content: "SetuCargo — Air Cargo Operations Console" },
      {
        property: "og:description",
        content:
          "Real-time AI-driven compliance clearance and cargo acceptance across exporter, airline/GHA, and customs personas.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap",
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="dark">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function AppNav() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-background/85 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="relative mx-auto flex h-14 max-w-[1400px] items-center justify-between gap-4 px-6">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <span className="mono text-sm font-bold">S</span>
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-sm font-semibold tracking-tight">SetuCargo</span>
            <span className="mono text-[10px] uppercase tracking-widest text-muted-foreground">
              ops
            </span>
          </div>
        </Link>

        <nav className="pointer-events-none absolute left-1/2 hidden -translate-x-1/2 items-center gap-1 md:flex">
          <div className="pointer-events-auto flex items-center gap-1">
            <NavItem to="/exporter">Exporter</NavItem>
            <NavItem to="/airline">Airline / GHA</NavItem>
            <NavItem to="/customs">Customs</NavItem>
          </div>
        </nav>

        <PersonaSwitcher />
      </div>
    </header>
  );
}

function NavItem({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link
      to={to}
      className="rounded px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-white/5 hover:text-foreground"
      activeProps={{ className: "bg-white/5 text-foreground" }}
    >
      {children}
    </Link>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      <PersonaProvider>
        <div className="flex min-h-screen flex-col bg-background">
          <AppNav />
          <main className="flex-1">
            <Outlet />
          </main>
        </div>
        <Toaster />
      </PersonaProvider>
    </QueryClientProvider>
  );
}

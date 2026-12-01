import { Tier } from "@/backend";
import { AccountControl } from "@/components/AccountControl";
import { ActivationCounter } from "@/components/ActivationCounter";
import { TierBadge } from "@/components/TierBadge";
import { useSubscription } from "@/hooks/useQueries";
import { cn } from "@/lib/utils";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  Activity,
  Bot,
  Cpu,
  Gauge,
  Menu,
  SlidersHorizontal,
  Tag,
  X,
  Zap,
} from "lucide-react";
import { type ReactNode, useEffect, useState } from "react";

const NAV_ITEMS = [
  {
    to: "/",
    label: "Tweak Library",
    icon: SlidersHorizontal,
    ocid: "nav.tweaks",
  },
  {
    to: "/speed-test",
    label: "Speed Test",
    icon: Gauge,
    ocid: "nav.speed_test",
  },
  {
    to: "/device-scan",
    label: "Device Scan",
    icon: Cpu,
    ocid: "nav.device_scan",
  },
  { to: "/assistant", label: "AI Assistant", icon: Bot, ocid: "nav.assistant" },
  { to: "/pricing", label: "Pricing", icon: Tag, ocid: "nav.pricing" },
] as const;

function Brand() {
  return (
    <Link to="/" data-ocid="brand.link" className="flex items-center gap-2.5">
      <span className="flex size-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
        <Zap className="size-4" strokeWidth={2.5} aria-hidden="true" />
      </span>
      <span className="flex flex-col leading-none">
        <span className="font-display text-sm font-bold uppercase tracking-[0.18em] text-foreground">
          Luminus
        </span>
        <span className="font-mono text-[9px] uppercase tracking-[0.32em] text-muted-foreground">
          Tweaks
        </span>
      </span>
    </Link>
  );
}

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  return (
    <nav aria-label="Primary" className="flex flex-col gap-1">
      {NAV_ITEMS.map((item) => {
        const active = pathname === item.to;
        const Icon = item.icon;
        return (
          <Link
            key={item.to}
            to={item.to}
            data-ocid={item.ocid}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={cn(
              "group flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-smooth",
              active
                ? "bg-sidebar-accent text-sidebar-accent-foreground"
                : "text-muted-foreground hover:bg-sidebar-accent/60 hover:text-sidebar-foreground",
            )}
          >
            <Icon
              className={cn(
                "size-4 shrink-0",
                active
                  ? "text-primary"
                  : "text-muted-foreground group-hover:text-sidebar-foreground",
              )}
              aria-hidden="true"
            />
            <span className="truncate">{item.label}</span>
            {active && (
              <span
                className="ml-auto size-1.5 rounded-full bg-primary animate-pulse-dot"
                aria-hidden="true"
              />
            )}
          </Link>
        );
      })}
    </nav>
  );
}

function SidebarFooter() {
  return (
    <div className="mt-auto space-y-3 border-t border-sidebar-border pt-4">
      <div className="flex items-center gap-2 px-1">
        <span
          className="size-1.5 rounded-full bg-success animate-pulse-dot"
          aria-hidden="true"
        />
        <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
          Console online
        </span>
      </div>
      <p className="px-1 font-mono text-[10px] leading-relaxed text-muted-foreground/70">
        v1.0 · Windows 10/11
      </p>
    </div>
  );
}

export function Layout({ children }: { children: ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { data: subscription } = useSubscription();

  useEffect(() => {
    if (pathname) setMobileOpen(false);
  }, [pathname]);

  return (
    <div className="min-h-dvh bg-background text-foreground">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col border-r border-sidebar-border bg-sidebar px-3 py-4 lg:flex">
        <div className="px-2 pb-6">
          <Brand />
        </div>
        <NavLinks />
        <SidebarFooter />
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Close navigation"
            data-ocid="nav.close_button"
            className="absolute inset-0 bg-background/80 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative flex h-full w-64 flex-col border-r border-sidebar-border bg-sidebar px-3 py-4">
            <div className="flex items-center justify-between px-2 pb-6">
              <Brand />
              <button
                type="button"
                aria-label="Close navigation"
                onClick={() => setMobileOpen(false)}
                className="inline-flex size-8 items-center justify-center rounded-md text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-foreground"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>
            <NavLinks onNavigate={() => setMobileOpen(false)} />
            <SidebarFooter />
          </aside>
        </div>
      )}

      <div className="lg:pl-60">
        <header className="sticky top-0 z-20 border-b border-border bg-card shadow-subtle">
          <div className="flex h-16 items-center gap-3 px-4 sm:px-6">
            <button
              type="button"
              aria-label="Open navigation"
              data-ocid="nav.open_button"
              onClick={() => setMobileOpen(true)}
              className="inline-flex size-9 items-center justify-center rounded-md border border-border bg-secondary text-secondary-foreground lg:hidden"
            >
              <Menu className="size-4" aria-hidden="true" />
            </button>

            <div className="lg:hidden">
              <Brand />
            </div>

            <div className="ml-auto flex items-center gap-4 sm:gap-6">
              <ActivationCounter className="hidden w-40 sm:flex" />
              <div
                className="hidden h-8 w-px bg-border sm:block"
                aria-hidden="true"
              />
              <div className="flex items-center gap-2">
                <TierBadge tier={subscription?.tier ?? Tier.free} />
                <AccountControl />
              </div>
            </div>
          </div>
          <div className="border-t border-border px-4 py-2 sm:hidden">
            <ActivationCounter />
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
          {children}
        </main>

        <footer className="border-t border-border bg-muted/40">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-2 px-4 py-5 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <p className="flex items-center gap-2">
              <Activity className="size-3.5" aria-hidden="true" />
              Luminus Tweaks · Windows gaming performance console
            </p>
            <p>
              © {new Date().getFullYear()}. Built with love using{" "}
              <a
                href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
                target="_blank"
                rel="noreferrer"
                className="text-foreground underline-offset-4 hover:underline"
              >
                caffeine.ai
              </a>
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
}

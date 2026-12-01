import type { Tier } from "@/backend";
import { TierBadge } from "@/components/TierBadge";
import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow: string;
  title: string;
  description: string;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-end sm:justify-between">
      <div className="space-y-2">
        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.28em] text-primary">
          {eyebrow}
        </p>
        <h1 className="font-display text-3xl font-bold tracking-tight text-foreground md:text-4xl">
          {title}
        </h1>
        <p className="max-w-2xl text-sm text-muted-foreground">{description}</p>
      </div>
      {actions && (
        <div className="flex shrink-0 items-center gap-2">{actions}</div>
      )}
    </div>
  );
}

export function PlaceholderPanel({
  icon: Icon,
  title,
  body,
  tier,
}: {
  icon: LucideIcon;
  title: string;
  body: string;
  tier?: Tier;
}) {
  return (
    <section
      data-ocid="page.placeholder_panel"
      className="console-grid relative overflow-hidden rounded-lg border border-border bg-card p-8 shadow-subtle animate-fade-in-up"
    >
      <div className="relative flex flex-col items-start gap-4">
        <span className="flex size-11 items-center justify-center rounded-md border border-border bg-background text-primary">
          <Icon className="size-5" aria-hidden="true" />
        </span>
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <h2 className="font-display text-lg font-semibold tracking-tight text-foreground">
              {title}
            </h2>
            {tier && <TierBadge tier={tier} showLock />}
          </div>
          <p className="max-w-xl text-sm leading-relaxed text-muted-foreground">
            {body}
          </p>
        </div>
        <div className="flex items-center gap-2 rounded-md border border-border bg-background px-3 py-2">
          <span
            className="size-1.5 rounded-full bg-warning animate-pulse-dot"
            aria-hidden="true"
          />
          <span className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
            Module initializing
          </span>
        </div>
      </div>
    </section>
  );
}

export function StatStrip({
  items,
  className,
}: {
  items: {
    label: string;
    value: ReactNode;
    tone?: "default" | "primary" | "muted";
  }[];
  className?: string;
}) {
  return (
    <dl
      className={cn(
        "grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-4",
        className,
      )}
    >
      {items.map((item) => (
        <div key={item.label} className="bg-card px-4 py-3">
          <dt className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
            {item.label}
          </dt>
          <dd
            className={cn(
              "readout mt-1 text-lg font-semibold",
              item.tone === "primary"
                ? "text-primary"
                : item.tone === "muted"
                  ? "text-muted-foreground"
                  : "text-foreground",
            )}
          >
            {item.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

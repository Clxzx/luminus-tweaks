import { Tier } from "@/backend";
import { TierBadge } from "@/components/TierBadge";
import type { TierPlan } from "@/components/pricing/tiers";
import { cn } from "@/lib/utils";
import { Check, Loader2, Sparkles } from "lucide-react";

export function TierCard({
  plan,
  currentTier,
  isPending,
  disabled,
  onSelect,
}: {
  plan: TierPlan;
  currentTier: Tier;
  isPending: boolean;
  disabled: boolean;
  onSelect: (tier: Tier) => void;
}) {
  const isCurrent = plan.tier === currentTier;
  const isFree = plan.tier === Tier.free;

  let actionLabel = `Upgrade to ${plan.name}`;
  if (isFree) actionLabel = "Included by default";
  else if (plan.oneTime) actionLabel = `Buy Lifetime — ${plan.price}`;
  else actionLabel = `Upgrade to ${plan.name} — ${plan.price}/mo`;

  return (
    <article
      data-ocid={`pricing.card.${plan.tier}`}
      className={cn(
        "relative flex flex-col rounded-lg border bg-card p-6 transition-smooth",
        plan.featured
          ? "border-primary/60 shadow-subtle ring-1 ring-primary/20"
          : "border-border",
        isCurrent && "border-primary",
      )}
    >
      {plan.featured && !isCurrent && (
        <span className="absolute -top-3 left-6 inline-flex items-center gap-1 rounded-full bg-primary px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-widest text-primary-foreground">
          <Sparkles className="size-3" aria-hidden="true" />
          Most popular
        </span>
      )}

      <div className="flex items-start justify-between gap-2">
        <div>
          <h2 className="font-display text-lg font-semibold tracking-tight text-foreground">
            {plan.name}
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">{plan.tagline}</p>
        </div>
        {isCurrent && <TierBadge tier={plan.tier} />}
      </div>

      <div className="mt-5 flex items-baseline gap-1.5">
        <span className="readout text-3xl font-bold text-foreground">
          {plan.price}
        </span>
        <span className="text-xs text-muted-foreground">{plan.cadence}</span>
      </div>
      {plan.oneTime && (
        <p className="mt-1 font-mono text-[10px] uppercase tracking-widest text-warning">
          One-time · never renews
        </p>
      )}

      <ul className="mt-5 flex-1 space-y-2.5">
        {plan.features.map((feature) => (
          <li key={feature} className="flex items-start gap-2 text-sm">
            <Check
              className="mt-0.5 size-4 shrink-0 text-primary"
              aria-hidden="true"
            />
            <span className="text-muted-foreground">{feature}</span>
          </li>
        ))}
      </ul>

      <div className="mt-6">
        {isCurrent ? (
          <div
            data-ocid={`pricing.current_state.${plan.tier}`}
            className="flex h-10 items-center justify-center rounded-md border border-primary/40 bg-primary/10 text-sm font-semibold text-primary"
          >
            Your current plan
          </div>
        ) : isFree ? (
          <div className="flex h-10 items-center justify-center rounded-md border border-border bg-muted/40 text-sm font-medium text-muted-foreground">
            {actionLabel}
          </div>
        ) : (
          <button
            type="button"
            data-ocid={`pricing.upgrade_button.${plan.tier}`}
            onClick={() => onSelect(plan.tier)}
            disabled={disabled || isPending}
            className={cn(
              "inline-flex h-10 w-full items-center justify-center gap-2 rounded-md text-sm font-semibold transition-smooth focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-60",
              plan.featured
                ? "bg-primary text-primary-foreground hover:bg-primary/90"
                : "border border-border bg-secondary text-secondary-foreground hover:bg-muted",
            )}
          >
            {isPending && (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            )}
            {isPending ? "Starting checkout…" : actionLabel}
          </button>
        )}
      </div>
    </article>
  );
}

import { SubscriptionStatus, Tier } from "@/backend";
import { TierBadge } from "@/components/TierBadge";
import { TIER_LABEL, timestampToDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import {
  CalendarClock,
  Infinity as InfinityIcon,
  ShieldCheck,
} from "lucide-react";

function formatRenewal(timestamp: bigint): string {
  const date = timestampToDate(timestamp);
  if (!date) return "Unavailable";
  return date.toLocaleDateString(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export function AccountStatusPanel({
  tier,
  status,
  renewsAt,
  demoMode,
}: {
  tier: Tier;
  status: SubscriptionStatus;
  renewsAt?: bigint;
  demoMode: boolean;
}) {
  const isLifetime = status === SubscriptionStatus.lifetime;
  const isMonthly =
    status === SubscriptionStatus.active && renewsAt !== undefined;
  const isExpired = status === SubscriptionStatus.expired;

  let detail: string;
  if (isLifetime) {
    detail = "Lifetime access — this plan never renews.";
  } else if (isMonthly && renewsAt !== undefined) {
    detail = `Renews on ${formatRenewal(renewsAt)}.`;
  } else if (isExpired) {
    detail = "Your paid plan has expired. Renew to restore access.";
  } else if (tier === Tier.free) {
    detail = "You're on the Free plan. Upgrade any time to unlock more.";
  } else {
    detail = "Your plan is active.";
  }

  return (
    <section
      data-ocid="pricing.account_panel"
      aria-label="Your current plan"
      className="console-grid relative overflow-hidden rounded-lg border border-border bg-card p-6 shadow-subtle"
    >
      <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-4">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-md border border-border bg-background text-primary">
            {isLifetime ? (
              <InfinityIcon className="size-5" aria-hidden="true" />
            ) : isMonthly ? (
              <CalendarClock className="size-5" aria-hidden="true" />
            ) : (
              <ShieldCheck className="size-5" aria-hidden="true" />
            )}
          </span>
          <div className="space-y-1">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.28em] text-muted-foreground">
              Your current plan
            </p>
            <div className="flex items-center gap-2">
              <h2 className="font-display text-xl font-semibold tracking-tight text-foreground">
                {TIER_LABEL[tier]}
              </h2>
              <TierBadge tier={tier} />
            </div>
            <p className="text-sm text-muted-foreground">{detail}</p>
          </div>
        </div>

        <div
          className={cn(
            "shrink-0 rounded-md border px-3 py-2 text-center",
            isLifetime
              ? "border-warning/40 bg-warning/10"
              : isMonthly
                ? "border-primary/40 bg-primary/10"
                : "border-border bg-background",
          )}
        >
          <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
            {isLifetime ? "Billing" : isMonthly ? "Next renewal" : "Status"}
          </p>
          <p className="readout mt-0.5 text-sm font-semibold text-foreground">
            {isLifetime
              ? "One-time"
              : isMonthly && renewsAt !== undefined
                ? formatRenewal(renewsAt)
                : isExpired
                  ? "Expired"
                  : "No renewal"}
          </p>
        </div>
      </div>

      {demoMode && (
        <p
          data-ocid="pricing.demo_notice"
          className="relative mt-4 rounded-md border border-warning/40 bg-warning/10 px-3 py-2 text-xs text-warning"
        >
          Demo mode — payment processing isn't configured, so upgrades won't
          charge you. Select any tier below to explore the app.
        </p>
      )}
    </section>
  );
}

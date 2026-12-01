import { Tier } from "@/backend";
import { TIER_LABEL } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Lock } from "lucide-react";

const TIER_STYLE: Record<Tier, string> = {
  [Tier.free]: "border-border bg-muted/60 text-muted-foreground",
  [Tier.plus]: "border-chart-2/40 bg-chart-2/10 text-chart-2",
  [Tier.pro]: "border-primary/40 bg-primary/10 text-primary",
  [Tier.lifetime]: "border-warning/40 bg-warning/10 text-warning",
};

export function TierBadge({
  tier,
  className,
  showLock = false,
}: {
  tier: Tier;
  className?: string;
  showLock?: boolean;
}) {
  return (
    <span
      data-ocid="tier.badge"
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-widest",
        TIER_STYLE[tier],
        className,
      )}
    >
      {showLock && <Lock className="size-2.5" aria-hidden="true" />}
      {TIER_LABEL[tier]}
    </span>
  );
}

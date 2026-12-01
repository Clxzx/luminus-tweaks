import { RiskLevel, type Tier, type Tweak } from "@/backend";
import { TierBadge } from "@/components/TierBadge";
import {
  CATEGORY_LABEL,
  RISK_LABEL,
  RISK_STYLE,
} from "@/components/tweaks/tweakMeta";
import { Button } from "@/components/ui/button";
import { TIER_LABEL, tierUnlocks } from "@/lib/format";
import { cn } from "@/lib/utils";
import {
  AlertTriangle,
  Check,
  Loader2,
  Lock,
  Power,
  RotateCcw,
  Terminal,
} from "lucide-react";

export type TweakPhase = "idle" | "applying" | "success" | "error";

export function TweakCard({
  tweak,
  index,
  userTier,
  isActive,
  phase,
  errorMessage,
  canActivate,
  isPending,
  onActivate,
  onDeactivate,
}: {
  tweak: Tweak;
  index: number;
  userTier: Tier;
  isActive: boolean;
  phase: TweakPhase;
  errorMessage?: string;
  canActivate: boolean;
  isPending: boolean;
  onActivate: () => void;
  onDeactivate: () => void;
}) {
  const unlocked = tierUnlocks(userTier, tweak.minTier);
  const busy = phase === "applying" || isPending;
  const position = index + 1;

  return (
    <article
      data-ocid={`tweak.card.${position}`}
      className={cn(
        "group relative flex flex-col gap-4 rounded-lg border bg-card p-5 shadow-subtle transition-smooth animate-fade-in-up",
        isActive ? "border-primary/50" : "border-border hover:border-border/80",
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
              {CATEGORY_LABEL[tweak.category]}
            </span>
            <span
              className={cn(
                "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-widest",
                RISK_STYLE[tweak.risk],
              )}
            >
              {tweak.risk === RiskLevel.advanced && (
                <AlertTriangle className="size-2.5" aria-hidden="true" />
              )}
              {RISK_LABEL[tweak.risk]}
            </span>
            {tweak.requiresReboot && (
              <span className="inline-flex items-center gap-1 rounded-full border border-border bg-muted/60 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
                <RotateCcw className="size-2.5" aria-hidden="true" />
                Reboot
              </span>
            )}
          </div>
          <h3 className="font-display text-base font-semibold leading-snug tracking-tight text-foreground">
            {tweak.name}
          </h3>
        </div>
        {isActive ? (
          <span
            data-ocid={`tweak.active_badge.${position}`}
            className="inline-flex shrink-0 items-center gap-1 rounded-full border border-primary/40 bg-primary/10 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-widest text-primary"
          >
            <Check className="size-2.5" aria-hidden="true" />
            Active
          </span>
        ) : (
          !unlocked && <TierBadge tier={tweak.minTier} showLock />
        )}
      </div>

      <p className="text-sm leading-relaxed text-muted-foreground">
        {tweak.description}
      </p>

      <div className="space-y-1.5">
        <span className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
          <Terminal className="size-3" aria-hidden="true" />
          Command
        </span>
        <pre className="overflow-x-auto rounded-md border border-border bg-background px-3 py-2.5">
          <code className="readout whitespace-pre text-[12px] leading-relaxed text-foreground">
            {tweak.command}
          </code>
        </pre>
      </div>

      <div className="rounded-md border border-border/70 bg-muted/30 px-3 py-2">
        <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
          Expected effect
        </span>
        <p className="mt-0.5 text-sm leading-relaxed text-foreground/90">
          {tweak.expectedEffect}
        </p>
      </div>

      {phase === "applying" && (
        <div
          data-ocid={`tweak.applying_state.${position}`}
          className="flex items-center gap-2 rounded-md border border-primary/30 bg-primary/5 px-3 py-2"
        >
          <Loader2
            className="size-3.5 animate-spin text-primary"
            aria-hidden="true"
          />
          <span className="font-mono text-[11px] uppercase tracking-widest text-primary">
            Applying command…
          </span>
        </div>
      )}

      {phase === "success" && (
        <div
          data-ocid={`tweak.success_state.${position}`}
          className="flex items-center gap-2 rounded-md border border-success/40 bg-success/10 px-3 py-2"
        >
          <Check className="size-3.5 text-success" aria-hidden="true" />
          <span className="text-sm text-success">
            Applied successfully
            {tweak.requiresReboot ? " — reboot to finish" : ""}.
          </span>
        </div>
      )}

      {phase === "error" && (
        <div
          data-ocid={`tweak.error_state.${position}`}
          className="flex items-start gap-2 rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2"
        >
          <AlertTriangle
            className="mt-0.5 size-3.5 shrink-0 text-destructive"
            aria-hidden="true"
          />
          <span className="text-sm text-destructive">
            {errorMessage ?? "Activation failed. Please try again."}
          </span>
        </div>
      )}

      <div className="mt-auto flex items-center justify-between gap-3 pt-1">
        <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
          {unlocked
            ? `Requires ${TIER_LABEL[tweak.minTier]}+`
            : `Locked · ${TIER_LABEL[tweak.minTier]} plan`}
        </span>
        {isActive ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            data-ocid={`tweak.deactivate_button.${position}`}
            disabled={busy}
            onClick={onDeactivate}
            className="gap-1.5"
          >
            {busy ? (
              <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <Power className="size-3.5" aria-hidden="true" />
            )}
            Deactivate
          </Button>
        ) : (
          <Button
            type="button"
            size="sm"
            data-ocid={`tweak.activate_button.${position}`}
            disabled={!unlocked || !canActivate || busy}
            onClick={onActivate}
            className="gap-1.5"
            title={
              !unlocked
                ? `Upgrade to ${TIER_LABEL[tweak.minTier]} to activate`
                : !canActivate
                  ? "Activation limit reached"
                  : undefined
            }
          >
            {busy ? (
              <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
            ) : !unlocked ? (
              <Lock className="size-3.5" aria-hidden="true" />
            ) : (
              <Power className="size-3.5" aria-hidden="true" />
            )}
            {unlocked ? "Activate" : "Locked"}
          </Button>
        )}
      </div>
    </article>
  );
}

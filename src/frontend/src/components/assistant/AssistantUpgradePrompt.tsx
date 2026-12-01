import { Tier } from "@/backend";
import { TierBadge } from "@/components/TierBadge";
import { Button } from "@/components/ui/button";
import { TIER_LABEL } from "@/lib/format";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Bot, Lock } from "lucide-react";

export function AssistantUpgradePrompt({ currentTier }: { currentTier: Tier }) {
  return (
    <section
      data-ocid="assistant.upgrade_panel"
      className="console-grid relative overflow-hidden rounded-lg border border-border bg-card p-6 shadow-subtle animate-fade-in-up sm:p-8"
    >
      <div className="relative flex flex-col items-start gap-5">
        <span className="flex size-12 items-center justify-center rounded-md border border-primary/40 bg-primary/10 text-primary">
          <Lock className="size-5" aria-hidden="true" />
        </span>

        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-display text-xl font-semibold tracking-tight text-foreground">
              Unlock the AI Assistant
            </h2>
            <TierBadge tier={Tier.pro} showLock />
          </div>
          <p className="max-w-xl text-sm leading-relaxed text-muted-foreground">
            The assistant reads your latest device scan and active tweaks to
            explain bottlenecks and recommend what to apply next. It is included
            with Pro and Lifetime plans.
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <Button asChild size="lg" data-ocid="assistant.upgrade_button">
            <Link to="/pricing">
              View plans
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </Button>
          <span className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
            <Bot className="size-3.5" aria-hidden="true" />
            Current plan: {TIER_LABEL[currentTier]}
          </span>
        </div>
      </div>
    </section>
  );
}

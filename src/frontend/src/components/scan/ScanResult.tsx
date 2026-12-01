import type { Tweak } from "@/backend";
import { TierBadge } from "@/components/TierBadge";
import { formatTimestamp } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Link } from "@tanstack/react-router";
import { ArrowRight, RotateCw, Sparkles } from "lucide-react";

const RISK_STYLE: Record<string, string> = {
  safe: "border-success/40 bg-success/10 text-success",
  moderate: "border-warning/40 bg-warning/10 text-warning",
  advanced: "border-destructive/40 bg-destructive/10 text-destructive",
};

function TweakRow({
  tweak,
  index,
}: {
  tweak: Tweak;
  index: number;
}) {
  return (
    <li
      data-ocid={`scan.recommendation.item.${index + 1}`}
      className="group flex flex-col gap-2 border-b border-border px-4 py-3.5 last:border-b-0 sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="min-w-0 space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-display text-sm font-semibold text-foreground">
            {tweak.name}
          </span>
          <span
            className={cn(
              "rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-widest",
              RISK_STYLE[tweak.risk] ??
                "border-border bg-muted text-muted-foreground",
            )}
          >
            {tweak.risk}
          </span>
          <TierBadge tier={tweak.minTier} />
        </div>
        <p className="max-w-xl text-xs leading-relaxed text-muted-foreground">
          {tweak.expectedEffect}
        </p>
      </div>
      <Link
        to="/"
        data-ocid={`scan.recommendation.link.${index + 1}`}
        className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-md border border-border bg-secondary px-3 py-1.5 text-xs font-semibold text-secondary-foreground transition-smooth hover:border-primary/50 hover:text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:self-auto"
      >
        Open in library
        <ArrowRight className="size-3.5" aria-hidden="true" />
      </Link>
    </li>
  );
}

export function ScanResult({
  scannedAt,
  readings,
  recommended,
  onRescan,
  isRescanning,
}: {
  scannedAt: bigint;
  readings: { label: string; value: string | null }[];
  recommended: Tweak[];
  onRescan: () => void;
  isRescanning: boolean;
}) {
  const detected = readings.filter((r) => r.value !== null).length;

  return (
    <section
      data-ocid="scan.result.panel"
      className="space-y-5 animate-fade-in-up"
    >
      <div className="flex flex-col gap-3 rounded-lg border border-border bg-card p-5 shadow-subtle sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-md border border-primary/40 bg-primary/10 text-primary">
            <Sparkles className="size-5" aria-hidden="true" />
          </span>
          <div className="space-y-1">
            <h2 className="font-display text-lg font-semibold tracking-tight text-foreground">
              Scan complete
            </h2>
            <p className="text-xs text-muted-foreground">
              <span className="readout text-foreground">{detected}</span> of{" "}
              {readings.length} specs detected ·{" "}
              <span className="readout">{formatTimestamp(scannedAt)}</span>
            </p>
          </div>
        </div>
        <button
          type="button"
          data-ocid="scan.rescan_button"
          onClick={onRescan}
          disabled={isRescanning}
          className="inline-flex h-9 items-center justify-center gap-2 rounded-md border border-border bg-secondary px-4 text-sm font-semibold text-secondary-foreground transition-smooth hover:border-primary/50 hover:text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:opacity-60"
        >
          <RotateCw
            className={cn("size-4", isRescanning && "animate-spin")}
            aria-hidden="true"
          />
          Rescan device
        </button>
      </div>

      <div className="overflow-hidden rounded-lg border border-border bg-card shadow-subtle">
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <h3 className="font-display text-sm font-semibold text-foreground">
            Recommended tweaks
          </h3>
          <span className="readout text-xs text-muted-foreground">
            {recommended.length} matched
          </span>
        </div>
        {recommended.length > 0 ? (
          <ul data-ocid="scan.recommendation.list">
            {recommended.map((tweak, index) => (
              <TweakRow key={tweak.id.toString()} tweak={tweak} index={index} />
            ))}
          </ul>
        ) : (
          <div
            data-ocid="scan.recommendation.empty_state"
            className="px-4 py-8 text-center text-sm text-muted-foreground"
          >
            No tweaks matched the specs this browser could read. Rescan on a
            desktop browser for a fuller profile.
          </div>
        )}
      </div>
    </section>
  );
}

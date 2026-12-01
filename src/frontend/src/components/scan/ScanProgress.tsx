import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import { Check, Loader2 } from "lucide-react";

export interface ScanStep {
  label: string;
  detail: string;
}

export function ScanProgress({
  steps,
  activeIndex,
  progress,
}: {
  steps: ScanStep[];
  activeIndex: number;
  progress: number;
}) {
  return (
    <section
      data-ocid="scan.loading_state"
      aria-live="polite"
      aria-busy="true"
      className="console-grid relative overflow-hidden rounded-lg border border-border bg-card p-6 shadow-subtle"
    >
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Loader2
            className="size-4 animate-spin text-primary"
            aria-hidden="true"
          />
          <h2 className="font-display text-base font-semibold text-foreground">
            Scanning hardware
          </h2>
        </div>
        <span className="readout text-sm font-semibold text-primary">
          {Math.round(progress)}%
        </span>
      </div>

      <Progress
        value={progress}
        aria-label="Scan progress"
        className="mt-4 h-1.5 bg-secondary"
      />

      <ol className="mt-5 space-y-2.5">
        {steps.map((step, index) => {
          const done = index < activeIndex;
          const active = index === activeIndex;
          return (
            <li
              key={step.label}
              className={cn(
                "flex items-start gap-3 text-sm transition-smooth",
                done
                  ? "text-muted-foreground"
                  : active
                    ? "text-foreground"
                    : "text-muted-foreground/50",
              )}
            >
              <span
                className={cn(
                  "mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full border",
                  done
                    ? "border-success/50 bg-success/15 text-success"
                    : active
                      ? "border-primary/60 bg-primary/15 text-primary"
                      : "border-border bg-background text-muted-foreground/50",
                )}
              >
                {done ? (
                  <Check className="size-2.5" aria-hidden="true" />
                ) : active ? (
                  <span className="size-1.5 rounded-full bg-primary animate-pulse-dot" />
                ) : (
                  <span className="size-1 rounded-full bg-current" />
                )}
              </span>
              <span className="min-w-0">
                <span className="font-medium">{step.label}</span>
                <span className="ml-2 font-mono text-[11px] text-muted-foreground">
                  {step.detail}
                </span>
              </span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

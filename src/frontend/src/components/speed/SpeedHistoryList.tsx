import type { SpeedTestResult } from "@/backend";
import { formatMbps, formatRelative, formatTimestamp } from "@/lib/format";
import { ArrowDown, ArrowUp, Clock, History } from "lucide-react";

function Metric({
  icon: Icon,
  label,
  value,
  unit,
}: {
  icon: typeof ArrowDown;
  label: string;
  value: string;
  unit: string;
}) {
  return (
    <div className="flex items-center gap-1.5">
      <Icon className="size-3.5 text-muted-foreground" aria-hidden="true" />
      <span className="sr-only">{label}</span>
      <span className="readout text-sm font-semibold text-foreground">
        {value}
      </span>
      <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
        {unit}
      </span>
    </div>
  );
}

export function SpeedHistoryList({
  results,
  isLoading,
}: {
  results: SpeedTestResult[] | undefined;
  isLoading: boolean;
}) {
  if (isLoading) {
    return (
      <div data-ocid="speed_test.history.loading_state" className="space-y-2">
        {Array.from({ length: 4 }, (_, i) => `history-skeleton-${i}`).map(
          (id) => (
            <div
              key={id}
              className="h-16 animate-pulse rounded-md border border-border bg-muted/40"
            />
          ),
        )}
      </div>
    );
  }

  if (!results || results.length === 0) {
    return (
      <div
        data-ocid="speed_test.history.empty_state"
        className="flex flex-col items-center gap-3 rounded-lg border border-dashed border-border bg-card/50 px-6 py-12 text-center"
      >
        <span className="flex size-11 items-center justify-center rounded-md border border-border bg-background text-muted-foreground">
          <History className="size-5" aria-hidden="true" />
        </span>
        <div className="space-y-1">
          <p className="font-display text-base font-semibold text-foreground">
            No measurements yet
          </p>
          <p className="max-w-sm text-sm text-muted-foreground">
            Run your first speed test and every reading will be logged here,
            newest first.
          </p>
        </div>
      </div>
    );
  }

  return (
    <ol data-ocid="speed_test.history.list" className="space-y-2">
      {results.map((result, index) => (
        <li
          key={result.id.toString()}
          data-ocid={`speed_test.history.item.${index + 1}`}
          className="flex flex-col gap-3 rounded-md border border-border bg-card px-4 py-3 transition-smooth hover:border-primary/40 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Clock className="size-3.5 shrink-0" aria-hidden="true" />
            <span className="font-medium text-foreground">
              {formatTimestamp(result.measuredAt)}
            </span>
            <span className="text-muted-foreground/60">·</span>
            <span>{formatRelative(result.measuredAt)}</span>
          </div>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <Metric
              icon={ArrowDown}
              label="Download"
              value={formatMbps(result.downloadMbps)}
              unit="Mbps"
            />
            <Metric
              icon={ArrowUp}
              label="Upload"
              value={formatMbps(result.uploadMbps)}
              unit="Mbps"
            />
            <Metric
              icon={Clock}
              label="Ping"
              value={Math.round(result.latencyMs).toString()}
              unit="ms"
            />
          </div>
        </li>
      ))}
    </ol>
  );
}

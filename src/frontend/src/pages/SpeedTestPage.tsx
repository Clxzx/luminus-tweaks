import { type SpeedTestResult, createActor } from "@/backend";
import { PageHeader } from "@/components/PageHeader";
import { type GaugePhase, SpeedGauge } from "@/components/speed/SpeedGauge";
import { SpeedHistoryList } from "@/components/speed/SpeedHistoryList";
import { useSpeedTestHistory } from "@/hooks/useQueries";
import { formatMbps } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useActor } from "@caffeineai/core-infrastructure";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Gauge as GaugeIcon,
  RefreshCw,
  Timer,
} from "lucide-react";
import { useEffect, useState } from "react";

const PHASE_SEQUENCE: GaugePhase[] = ["latency", "download", "upload"];

function useRunSpeedTest() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (): Promise<SpeedTestResult> => {
      if (!actor) throw new Error("Backend is not ready");
      return actor.runSpeedTest();
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["speedTestHistory"] });
    },
  });
}

function ResultTile({
  icon: Icon,
  label,
  value,
  unit,
  tone,
}: {
  icon: typeof ArrowDown;
  label: string;
  value: string;
  unit: string;
  tone: "download" | "upload" | "latency";
}) {
  const toneClass =
    tone === "download"
      ? "text-chart-1"
      : tone === "upload"
        ? "text-chart-2"
        : "text-chart-3";
  return (
    <div className="rounded-lg border border-border bg-card px-4 py-4">
      <div className="flex items-center gap-2">
        <Icon className={cn("size-4", toneClass)} aria-hidden="true" />
        <span className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
          {label}
        </span>
      </div>
      <p className="readout mt-2 text-2xl font-bold text-foreground">
        {value}
        <span className="ml-1 font-mono text-xs font-medium uppercase tracking-wider text-muted-foreground">
          {unit}
        </span>
      </p>
    </div>
  );
}

export default function SpeedTestPage() {
  const { data: history, isLoading: historyLoading } = useSpeedTestHistory();
  const runTest = useRunSpeedTest();
  const [phase, setPhase] = useState<GaugePhase>("idle");
  const [result, setResult] = useState<SpeedTestResult | null>(null);

  const running = runTest.isPending;

  // Advance the phase indicator while the backend measures, purely as feedback.
  useEffect(() => {
    if (!running) return;
    setPhase("latency");
    let step = 0;
    const timer = window.setInterval(() => {
      step = Math.min(step + 1, PHASE_SEQUENCE.length - 1);
      setPhase(PHASE_SEQUENCE[step]);
    }, 1400);
    return () => window.clearInterval(timer);
  }, [running]);

  const handleStart = () => {
    setResult(null);
    runTest.mutate(undefined, {
      onSuccess: (measured) => {
        setResult(measured);
        setPhase("done");
      },
      onError: () => {
        setPhase("idle");
      },
    });
  };

  const gaugeValue = !running && result ? result.downloadMbps : null;

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Network"
        title="Speed Test"
        description="Measure real download, upload and latency readings, then track how they change over time."
        actions={
          <button
            type="button"
            data-ocid="speed_test.start_button"
            onClick={handleStart}
            disabled={running}
            className="inline-flex h-10 items-center gap-2 rounded-md bg-primary px-5 text-sm font-semibold text-primary-foreground transition-smooth hover:bg-primary/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-60"
          >
            {running ? (
              <RefreshCw className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <GaugeIcon className="size-4" aria-hidden="true" />
            )}
            {running ? "Testing…" : "Start Test"}
          </button>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        {/* Measurement console */}
        <section
          data-ocid="speed_test.panel"
          className="console-grid relative overflow-hidden rounded-lg border border-border bg-card p-6 shadow-subtle animate-fade-in-up"
        >
          <div className="relative flex flex-col items-center gap-4">
            <SpeedGauge
              value={gaugeValue}
              phase={phase}
              unit="Mbps"
              active={running}
            />

            {runTest.isError && (
              <div
                data-ocid="speed_test.error_state"
                role="alert"
                className="flex w-full flex-col gap-3 rounded-md border border-destructive/40 bg-destructive/10 px-4 py-3"
              >
                <div className="flex items-start gap-2">
                  <AlertTriangle
                    className="mt-0.5 size-4 shrink-0 text-destructive"
                    aria-hidden="true"
                  />
                  <div className="space-y-1">
                    <p className="text-sm font-semibold text-foreground">
                      Could not reach the speed test service
                    </p>
                    <p className="text-xs text-muted-foreground">
                      No reading was recorded. Check your connection and try
                      again.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  data-ocid="speed_test.retry_button"
                  onClick={handleStart}
                  className="inline-flex h-9 items-center justify-center gap-2 self-start rounded-md border border-border bg-background px-4 text-sm font-medium text-foreground transition-smooth hover:bg-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  <RefreshCw className="size-4" aria-hidden="true" />
                  Retry test
                </button>
              </div>
            )}

            {!running && !runTest.isError && !result && (
              <p className="max-w-xs text-center text-sm text-muted-foreground">
                Press{" "}
                <span className="font-medium text-foreground">Start Test</span>{" "}
                to measure your live connection. Every value is a real reading.
              </p>
            )}

            {result && !running && (
              <div
                data-ocid="speed_test.success_state"
                className="grid w-full grid-cols-1 gap-3 sm:grid-cols-3"
              >
                <ResultTile
                  icon={ArrowDown}
                  label="Download"
                  value={formatMbps(result.downloadMbps)}
                  unit="Mbps"
                  tone="download"
                />
                <ResultTile
                  icon={ArrowUp}
                  label="Upload"
                  value={formatMbps(result.uploadMbps)}
                  unit="Mbps"
                  tone="upload"
                />
                <ResultTile
                  icon={Timer}
                  label="Ping"
                  value={Math.round(result.latencyMs).toString()}
                  unit="ms"
                  tone="latency"
                />
              </div>
            )}
          </div>
        </section>

        {/* History */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold tracking-tight text-foreground">
              Recent tests
            </h2>
            <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
              Newest first
            </span>
          </div>
          <SpeedHistoryList results={history} isLoading={historyLoading} />
        </section>
      </div>
    </div>
  );
}

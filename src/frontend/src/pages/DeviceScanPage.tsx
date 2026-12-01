import type { DeviceScan, DeviceSpecs, Tweak } from "@/backend";
import { createActor } from "@/backend";
import { SignInButton } from "@/components/InternetIdentity";
import { PageHeader } from "@/components/PageHeader";
import { ScanProgress, type ScanStep } from "@/components/scan/ScanProgress";
import { ScanResult } from "@/components/scan/ScanResult";
import { SpecGrid } from "@/components/scan/SpecGrid";
import { useLatestScan } from "@/hooks/useQueries";
import { type SpecReading, detectDeviceSpecs } from "@/lib/device-specs";
import { useActor, useInternetIdentity } from "@caffeineai/core-infrastructure";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Cpu, ScanLine } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

const SCAN_STEPS: ScanStep[] = [
  { label: "CPU", detail: "cores & model" },
  { label: "Memory", detail: "device memory" },
  { label: "Graphics", detail: "WebGL renderer" },
  { label: "Operating system", detail: "platform version" },
  { label: "Storage", detail: "quota estimate" },
  { label: "Display", detail: "refresh rate" },
];

const STEP_DELAY_MS = 320;

function useTweakCatalog() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["tweaks"],
    queryFn: async () => {
      if (!actor) throw new Error("Backend is not ready");
      return actor.listTweaks();
    },
    enabled: !!actor && !isFetching,
  });
}

function useSubmitScan() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (specs: DeviceSpecs) => {
      if (!actor) throw new Error("Backend is not ready");
      return actor.submitDeviceScan(specs);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["latestScan"] });
    },
  });
}

function ScanIntro({
  onScan,
  disabled,
}: { onScan: () => void; disabled: boolean }) {
  return (
    <section
      data-ocid="scan.intro.panel"
      className="console-grid relative overflow-hidden rounded-lg border border-border bg-card p-8 shadow-subtle animate-fade-in-up"
    >
      <div className="relative flex flex-col items-start gap-5">
        <span className="flex size-12 items-center justify-center rounded-md border border-border bg-background text-primary">
          <Cpu className="size-6" aria-hidden="true" />
        </span>
        <div className="space-y-2">
          <h2 className="font-display text-xl font-semibold tracking-tight text-foreground">
            Read your real hardware profile
          </h2>
          <p className="max-w-xl text-sm leading-relaxed text-muted-foreground">
            The scan reads what your browser can actually see — core count,
            memory, GPU renderer, OS, storage and display refresh — then matches
            tweaks to that exact profile. Anything the browser hides is marked
            unavailable, never guessed.
          </p>
        </div>
        <button
          type="button"
          data-ocid="scan.start_button"
          onClick={onScan}
          disabled={disabled}
          className="inline-flex h-11 items-center gap-2 rounded-md bg-primary px-6 text-sm font-semibold text-primary-foreground transition-smooth hover:bg-primary/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:opacity-60"
        >
          <ScanLine className="size-4" aria-hidden="true" />
          Scan my device
        </button>
      </div>
    </section>
  );
}

function ScanWorkspace() {
  const { data: latestScan, isLoading: scanLoading } = useLatestScan();
  const { data: tweaks } = useTweakCatalog();
  const submitScan = useSubmitScan();

  const [phase, setPhase] = useState<"idle" | "scanning" | "done">("idle");
  const [activeStep, setActiveStep] = useState(0);
  const [progress, setProgress] = useState(0);
  const [readings, setReadings] = useState<SpecReading[]>([]);
  const [result, setResult] = useState<DeviceScan | null>(null);
  const [error, setError] = useState<string | null>(null);
  const timers = useRef<number[]>([]);

  const clearTimers = useCallback(() => {
    for (const id of timers.current) window.clearTimeout(id);
    timers.current = [];
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  const runScan = useCallback(async () => {
    clearTimers();
    setError(null);
    setPhase("scanning");
    setActiveStep(0);
    setProgress(0);

    // Animate the step readout while the real detection runs.
    SCAN_STEPS.forEach((_, index) => {
      const id = window.setTimeout(() => {
        setActiveStep(index);
        setProgress(Math.round(((index + 1) / SCAN_STEPS.length) * 90));
      }, index * STEP_DELAY_MS);
      timers.current.push(id);
    });

    try {
      const detected = await detectDeviceSpecs();
      setReadings(detected.readings);
      const scan = await submitScan.mutateAsync(detected.specs);
      clearTimers();
      setProgress(100);
      setActiveStep(SCAN_STEPS.length);
      setResult(scan);
      setPhase("done");
    } catch (err) {
      clearTimers();
      setPhase("idle");
      setError(
        err instanceof Error
          ? err.message
          : "The scan could not be saved. Please try again.",
      );
    }
  }, [clearTimers, submitScan]);

  const tweakById = new Map<string, Tweak>(
    (tweaks ?? []).map((t) => [t.id.toString(), t]),
  );

  const displayScan = result ?? latestScan ?? null;
  const recommended: Tweak[] = displayScan
    ? displayScan.recommendedTweakIds
        .map((id) => tweakById.get(id.toString()))
        .filter((t): t is Tweak => t !== undefined)
    : [];

  const displayReadings: SpecReading[] =
    readings.length > 0
      ? readings
      : displayScan
        ? specsToReadings(displayScan)
        : [];

  return (
    <div className="space-y-6">
      {error && (
        <div
          role="alert"
          data-ocid="scan.error_state"
          className="rounded-md border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          {error}
        </div>
      )}

      {phase === "scanning" ? (
        <ScanProgress
          steps={SCAN_STEPS}
          activeIndex={activeStep}
          progress={progress}
        />
      ) : phase === "done" && displayScan ? (
        <ScanResult
          scannedAt={displayScan.scannedAt}
          readings={displayReadings}
          recommended={recommended}
          onRescan={() => void runScan()}
          isRescanning={submitScan.isPending}
        />
      ) : scanLoading ? (
        <div
          data-ocid="scan.loading_state"
          className="rounded-lg border border-border bg-card p-8 text-sm text-muted-foreground"
        >
          Loading your last scan…
        </div>
      ) : displayScan ? (
        <ScanResult
          scannedAt={displayScan.scannedAt}
          readings={displayReadings}
          recommended={recommended}
          onRescan={() => void runScan()}
          isRescanning={submitScan.isPending}
        />
      ) : (
        <ScanIntro
          onScan={() => void runScan()}
          disabled={submitScan.isPending}
        />
      )}

      {phase !== "scanning" && displayReadings.length > 0 && (
        <div className="space-y-3">
          <h2 className="font-mono text-[10px] font-semibold uppercase tracking-[0.28em] text-muted-foreground">
            Detected specs
          </h2>
          <SpecGrid readings={displayReadings} />
        </div>
      )}
    </div>
  );
}

function specsToReadings(scan: DeviceScan): SpecReading[] {
  const s = scan.specs;
  const reason = "Not reported in this scan.";
  return [
    {
      key: "cpuModel",
      label: "CPU model",
      value: s.cpuModel ?? null,
      reason: s.cpuModel ? null : reason,
    },
    {
      key: "cpuCores",
      label: "CPU cores",
      value: s.cpuCores !== undefined ? `${s.cpuCores} logical cores` : null,
      reason: s.cpuCores !== undefined ? null : reason,
    },
    {
      key: "ramGb",
      label: "Memory",
      value: s.ramGb !== undefined ? `${s.ramGb} GB` : null,
      reason: s.ramGb !== undefined ? null : reason,
    },
    {
      key: "gpuModel",
      label: "Graphics",
      value: s.gpuModel ?? null,
      reason: s.gpuModel ? null : reason,
    },
    {
      key: "osVersion",
      label: "Operating system",
      value: s.osVersion ?? null,
      reason: s.osVersion ? null : reason,
    },
    {
      key: "storageGb",
      label: "Storage",
      value: s.storageGb !== undefined ? `${s.storageGb} GB available` : null,
      reason: s.storageGb !== undefined ? null : reason,
    },
    {
      key: "refreshRateHz",
      label: "Display refresh",
      value: s.refreshRateHz !== undefined ? `${s.refreshRateHz} Hz` : null,
      reason: s.refreshRateHz !== undefined ? null : reason,
    },
  ];
}

function SignInGate() {
  return (
    <section
      data-ocid="scan.signin.panel"
      className="console-grid relative overflow-hidden rounded-lg border border-border bg-card p-8 text-center shadow-subtle"
    >
      <div className="relative mx-auto flex max-w-md flex-col items-center gap-4">
        <span className="flex size-12 items-center justify-center rounded-md border border-border bg-background text-primary">
          <Cpu className="size-6" aria-hidden="true" />
        </span>
        <div className="space-y-2">
          <h2 className="font-display text-xl font-semibold tracking-tight text-foreground">
            Sign in to scan your device
          </h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Your scan is saved to your account so recommendations stay matched
            to your machine. Sign in with Internet Identity to begin.
          </p>
        </div>
        <SignInButton className="inline-flex h-11 items-center rounded-md bg-primary px-6 text-sm font-semibold text-primary-foreground transition-smooth hover:bg-primary/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:opacity-60" />
      </div>
    </section>
  );
}

export default function DeviceScanPage() {
  const { identity, isInitializing, isLoggingIn } = useInternetIdentity();
  const authenticated = !!identity && !identity.getPrincipal().isAnonymous();

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Hardware"
        title="Device Scan"
        description="Read your CPU, GPU, memory and display specs, then get the tweaks that fit your exact machine."
      />
      {isInitializing || isLoggingIn ? (
        <div
          data-ocid="scan.loading_state"
          className="rounded-lg border border-border bg-card p-8 text-sm text-muted-foreground"
        >
          Loading your session…
        </div>
      ) : authenticated ? (
        <ScanWorkspace />
      ) : (
        <SignInGate />
      )}
    </div>
  );
}

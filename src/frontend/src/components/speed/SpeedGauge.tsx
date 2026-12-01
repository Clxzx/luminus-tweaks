import { cn } from "@/lib/utils";

const SIZE = 260;
const STROKE = 14;
const RADIUS = (SIZE - STROKE) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
/** Sweep the arc across 270° so the dial reads like an instrument. */
const ARC_FRACTION = 0.75;
const ARC_LENGTH = CIRCUMFERENCE * ARC_FRACTION;

export type GaugePhase = "idle" | "latency" | "download" | "upload" | "done";

const PHASE_LABEL: Record<GaugePhase, string> = {
  idle: "Ready",
  latency: "Measuring latency",
  download: "Measuring download",
  upload: "Measuring upload",
  done: "Test complete",
};

/**
 * Maps a measured Mbps value onto the dial. The scale is logarithmic so a
 * 5 Mbps link and a 900 Mbps link both read clearly on the same gauge.
 */
function valueToFraction(value: number): number {
  if (!Number.isFinite(value) || value <= 0) return 0;
  const max = 1000;
  const clamped = Math.min(value, max);
  return Math.log10(clamped + 1) / Math.log10(max + 1);
}

export function SpeedGauge({
  value,
  phase,
  unit,
  active,
}: {
  value: number | null;
  phase: GaugePhase;
  unit: string;
  active: boolean;
}) {
  const fraction = value === null ? 0 : valueToFraction(value);
  const dash = ARC_LENGTH * fraction;
  const display = value === null ? "—" : value.toFixed(1);

  return (
    <div
      data-ocid="speed_test.gauge"
      className="relative flex flex-col items-center justify-center"
    >
      <svg
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        className="size-56 sm:size-64"
        role="img"
        aria-label={
          value === null
            ? "Speed gauge, no reading yet"
            : `Speed gauge reading ${display} ${unit}`
        }
      >
        <defs>
          <linearGradient id="gauge-fill" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="oklch(var(--chart-1))" />
            <stop offset="100%" stopColor="oklch(var(--chart-2))" />
          </linearGradient>
        </defs>
        <g transform={`rotate(135 ${SIZE / 2} ${SIZE / 2})`}>
          <circle
            cx={SIZE / 2}
            cy={SIZE / 2}
            r={RADIUS}
            fill="none"
            stroke="oklch(var(--border))"
            strokeWidth={STROKE}
            strokeLinecap="round"
            strokeDasharray={`${ARC_LENGTH} ${CIRCUMFERENCE}`}
          />
          <circle
            cx={SIZE / 2}
            cy={SIZE / 2}
            r={RADIUS}
            fill="none"
            stroke="url(#gauge-fill)"
            strokeWidth={STROKE}
            strokeLinecap="round"
            strokeDasharray={`${dash} ${CIRCUMFERENCE}`}
            className="transition-[stroke-dasharray] duration-700 ease-out motion-reduce:transition-none"
          />
        </g>
      </svg>

      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
        <span
          className={cn(
            "readout text-5xl font-bold tabular-nums text-foreground sm:text-6xl",
            active && "text-primary",
          )}
        >
          {display}
        </span>
        <span className="mt-1 font-mono text-[11px] uppercase tracking-[0.28em] text-muted-foreground">
          {unit}
        </span>
      </div>

      <div className="mt-2 flex items-center gap-2">
        <span
          className={cn(
            "size-1.5 rounded-full",
            active ? "bg-primary animate-pulse-dot" : "bg-muted-foreground/50",
          )}
          aria-hidden="true"
        />
        <span
          data-ocid="speed_test.phase"
          className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground"
        >
          {PHASE_LABEL[phase]}
        </span>
      </div>
    </div>
  );
}

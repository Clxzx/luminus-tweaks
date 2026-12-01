import { useActivationAllowance } from "@/hooks/useQueries";
import { cn } from "@/lib/utils";

const SEGMENTS = 10;

export function ActivationCounter({ className }: { className?: string }) {
  const { data, isLoading } = useActivationAllowance();

  const used = data ? Number(data.activationCount) : 0;
  const limit = data?.activationLimit ? Number(data.activationLimit) : null;
  const unlimited = data !== undefined && limit === null;
  const filled = limit
    ? Math.min(SEGMENTS, Math.round((used / limit) * SEGMENTS))
    : 0;

  return (
    <div
      data-ocid="header.activation_counter"
      className={cn("flex flex-col gap-1.5", className)}
    >
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
          Activations
        </span>
        <span className="readout text-xs text-foreground">
          {isLoading ? (
            <span className="text-muted-foreground">—</span>
          ) : unlimited ? (
            <span className="text-primary">Unlimited</span>
          ) : (
            <>
              <span className="text-primary">{used}</span>
              <span className="text-muted-foreground"> / {limit}</span>
            </>
          )}
        </span>
      </div>
      <div className="flex gap-1" aria-hidden="true">
        {Array.from({ length: SEGMENTS }, (_, i) => `seg-${i}`).map((id, i) => (
          <span
            key={id}
            className={cn(
              "h-2.5 w-2 flex-1 rounded-[1px] transition-colors",
              unlimited || i < filled ? "bg-primary" : "bg-muted",
            )}
          />
        ))}
      </div>
    </div>
  );
}

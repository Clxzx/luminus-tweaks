import type { SpecReading } from "@/lib/device-specs";
import { cn } from "@/lib/utils";
import { AlertCircle, CheckCircle2 } from "lucide-react";

export function SpecGrid({ readings }: { readings: SpecReading[] }) {
  return (
    <ul
      data-ocid="scan.specs.list"
      className="grid grid-cols-1 gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-2"
    >
      {readings.map((reading, index) => {
        const available = reading.value !== null;
        return (
          <li
            key={reading.key}
            data-ocid={`scan.specs.item.${index + 1}`}
            className="flex flex-col gap-1.5 bg-card px-4 py-3.5"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
                {reading.label}
              </span>
              {available ? (
                <CheckCircle2
                  className="size-3.5 shrink-0 text-success"
                  aria-label="Detected"
                />
              ) : (
                <AlertCircle
                  className="size-3.5 shrink-0 text-warning"
                  aria-label="Unavailable"
                />
              )}
            </div>
            <span
              className={cn(
                "break-words text-sm font-medium",
                available ? "readout text-foreground" : "text-muted-foreground",
              )}
            >
              {reading.value ?? "Unavailable"}
            </span>
            {!available && reading.reason && (
              <span className="text-[11px] leading-snug text-muted-foreground/80">
                {reading.reason}
              </span>
            )}
          </li>
        );
      })}
    </ul>
  );
}

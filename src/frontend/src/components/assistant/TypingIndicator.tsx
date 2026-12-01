import { Bot } from "lucide-react";

export function TypingIndicator() {
  return (
    <li
      data-ocid="assistant.loading_state"
      className="flex gap-3 animate-fade-in-up"
      aria-live="polite"
    >
      <span
        className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-md border border-primary/40 bg-primary/10 text-primary"
        aria-hidden="true"
      >
        <Bot className="size-4" />
      </span>
      <div className="flex items-center gap-2 rounded-lg border border-border bg-card px-3.5 py-3">
        <span className="flex items-center gap-1" aria-hidden="true">
          <span className="size-1.5 rounded-full bg-primary animate-pulse-dot" />
          <span
            className="size-1.5 rounded-full bg-primary animate-pulse-dot"
            style={{ animationDelay: "150ms" }}
          />
          <span
            className="size-1.5 rounded-full bg-primary animate-pulse-dot"
            style={{ animationDelay: "300ms" }}
          />
        </span>
        <span className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
          Analyzing your setup…
        </span>
      </div>
    </li>
  );
}

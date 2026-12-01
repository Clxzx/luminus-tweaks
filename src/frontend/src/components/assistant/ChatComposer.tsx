import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { SendHorizontal } from "lucide-react";
import { type FormEvent, useState } from "react";

const SUGGESTIONS = [
  "Which tweak should I apply first for higher FPS?",
  "Is my GPU or CPU the bottleneck?",
  "Explain what the power plan tweak changes.",
];

export function ChatComposer({
  onSend,
  isPending,
  error,
}: {
  onSend: (text: string) => void;
  isPending: boolean;
  error: string | null;
}) {
  const [draft, setDraft] = useState("");

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const text = draft.trim();
    if (!text || isPending) return;
    setDraft("");
    onSend(text);
  };

  return (
    <form
      onSubmit={submit}
      className="space-y-3 rounded-lg border border-border bg-card p-3 shadow-subtle sm:p-4"
    >
      {error && (
        <p
          data-ocid="assistant.error_state"
          role="alert"
          className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive"
        >
          {error}
        </p>
      )}

      <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
        <label htmlFor="assistant-input" className="sr-only">
          Ask the assistant
        </label>
        <Textarea
          id="assistant-input"
          data-ocid="assistant.input"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault();
              submit(event);
            }
          }}
          placeholder="Ask about your device, tweaks or gaming performance…"
          rows={2}
          disabled={isPending}
          className="min-h-[52px] resize-none"
        />
        <Button
          type="submit"
          data-ocid="assistant.send_button"
          disabled={isPending || draft.trim().length === 0}
          className="h-[52px] shrink-0 px-5"
        >
          <SendHorizontal className="size-4" aria-hidden="true" />
          Send
        </Button>
      </div>

      <div className="flex flex-wrap gap-2">
        {SUGGESTIONS.map((suggestion, index) => (
          <button
            key={suggestion}
            type="button"
            data-ocid={`assistant.suggestion.${index + 1}`}
            disabled={isPending}
            onClick={() => setDraft(suggestion)}
            className="rounded-full border border-border bg-background px-3 py-1 text-xs text-muted-foreground transition-smooth hover:border-primary/40 hover:text-foreground disabled:opacity-50"
          >
            {suggestion}
          </button>
        ))}
      </div>
    </form>
  );
}

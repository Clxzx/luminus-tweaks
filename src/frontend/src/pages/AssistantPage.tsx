import { type ChatMessage, Tier, createActor } from "@/backend";
import { PageHeader } from "@/components/PageHeader";
import { AssistantUpgradePrompt } from "@/components/assistant/AssistantUpgradePrompt";
import { ChatComposer } from "@/components/assistant/ChatComposer";
import { ChatMessageBubble } from "@/components/assistant/ChatMessageBubble";
import { TypingIndicator } from "@/components/assistant/TypingIndicator";
import { Button } from "@/components/ui/button";
import { useChatHistory, useSubscription } from "@/hooks/useQueries";
import { TIER_RANK } from "@/lib/format";
import { useActor } from "@caffeineai/core-infrastructure";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Bot, Eraser, Sparkles } from "lucide-react";
import { useEffect, useRef, useState } from "react";

function friendlyError(error: unknown): string {
  const raw = error instanceof Error ? error.message : String(error);
  if (/requires a Pro or Lifetime/i.test(raw)) {
    return "The AI assistant requires a Pro or Lifetime plan.";
  }
  if (/cannot be empty/i.test(raw)) {
    return "Please type a message before sending.";
  }
  if (/could not generate a reply/i.test(raw)) {
    return "The assistant could not generate a reply. Please try again.";
  }
  return "Something went wrong reaching the assistant. Please try again.";
}

export default function AssistantPage() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  const { data: subscription } = useSubscription();
  const { data: history, isLoading } = useChatHistory();
  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const unlocked = subscription
    ? TIER_RANK[subscription.tier] >= TIER_RANK.pro
    : false;

  const sendMessage = useMutation({
    mutationFn: async (prompt: string): Promise<ChatMessage> => {
      if (!actor) throw new Error("Backend is not ready");
      return actor.sendAssistantMessage(prompt);
    },
    onMutate: () => setError(null),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["chatHistory"] });
    },
    onError: (mutationError) => setError(friendlyError(mutationError)),
  });

  const clearHistory = useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error("Backend is not ready");
      return actor.clearChatHistory();
    },
    onMutate: () => setError(null),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["chatHistory"] });
    },
    onError: (mutationError) => setError(friendlyError(mutationError)),
  });

  const messages = history ?? [];
  const messageCount = messages.length;

  useEffect(() => {
    if (messageCount === 0 && !sendMessage.isPending) return;
    const node = scrollRef.current;
    if (node) node.scrollTop = node.scrollHeight;
  }, [messageCount, sendMessage.isPending]);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Intelligence"
        title="AI Assistant"
        description="Ask about your device, tweaks and gaming performance. Included with Pro and Lifetime."
        actions={
          unlocked && messageCount > 0 ? (
            <Button
              type="button"
              variant="outline"
              data-ocid="assistant.clear_button"
              disabled={clearHistory.isPending}
              onClick={() => clearHistory.mutate()}
            >
              <Eraser className="size-4" aria-hidden="true" />
              {clearHistory.isPending ? "Clearing…" : "Clear chat"}
            </Button>
          ) : undefined
        }
      />

      {!unlocked ? (
        <AssistantUpgradePrompt currentTier={subscription?.tier ?? Tier.free} />
      ) : (
        <div className="flex flex-col gap-4">
          <div
            ref={scrollRef}
            data-ocid="assistant.panel"
            className="max-h-[58vh] min-h-[320px] overflow-y-auto rounded-lg border border-border bg-background/60 p-4 sm:p-5"
          >
            {isLoading ? (
              <div
                data-ocid="assistant.loading_state"
                className="flex h-full min-h-[280px] items-center justify-center"
              >
                <span className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
                  Loading conversation…
                </span>
              </div>
            ) : messageCount === 0 && !sendMessage.isPending ? (
              <div
                data-ocid="assistant.empty_state"
                className="flex h-full min-h-[280px] flex-col items-center justify-center gap-3 text-center"
              >
                <span className="flex size-12 items-center justify-center rounded-md border border-primary/40 bg-primary/10 text-primary">
                  <Sparkles className="size-5" aria-hidden="true" />
                </span>
                <div className="space-y-1">
                  <p className="font-display text-base font-semibold text-foreground">
                    Start a conversation
                  </p>
                  <p className="max-w-sm text-sm text-muted-foreground">
                    Ask how to squeeze more FPS out of your hardware, or what a
                    tweak actually changes.
                  </p>
                </div>
              </div>
            ) : (
              <ul className="flex flex-col gap-4">
                {messages.map((message, index) => (
                  <ChatMessageBubble
                    key={message.id.toString()}
                    message={message}
                    index={index + 1}
                  />
                ))}
                {sendMessage.isPending && <TypingIndicator />}
              </ul>
            )}
          </div>

          <ChatComposer
            onSend={(text) => sendMessage.mutate(text)}
            isPending={sendMessage.isPending}
            error={error}
          />

          <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
            <Bot className="size-3" aria-hidden="true" />
            Replies are generated from your latest scan and active tweaks. The
            assistant never runs commands on your machine.
          </p>
        </div>
      )}
    </div>
  );
}

import { type ChatMessage, ChatRole } from "@/backend";
import { formatTimestamp } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Bot, User } from "lucide-react";

export function ChatMessageBubble({
  message,
  index,
}: {
  message: ChatMessage;
  index: number;
}) {
  const isUser = message.role === ChatRole.user;

  return (
    <li
      data-ocid={`assistant.message.${index}`}
      className={cn(
        "flex gap-3 animate-fade-in-up",
        isUser ? "flex-row-reverse" : "flex-row",
      )}
    >
      <span
        className={cn(
          "mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-md border",
          isUser
            ? "border-border bg-secondary text-secondary-foreground"
            : "border-primary/40 bg-primary/10 text-primary",
        )}
        aria-hidden="true"
      >
        {isUser ? <User className="size-4" /> : <Bot className="size-4" />}
      </span>

      <div
        className={cn(
          "flex min-w-0 max-w-[85%] flex-col gap-1",
          isUser ? "items-end" : "items-start",
        )}
      >
        <div
          className={cn(
            "rounded-lg border px-3.5 py-2.5 text-sm leading-relaxed",
            isUser
              ? "border-border bg-secondary text-secondary-foreground"
              : "border-border bg-card text-card-foreground",
          )}
        >
          <p className="whitespace-pre-wrap break-words">{message.content}</p>
        </div>
        <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
          {isUser ? "You" : "Assistant"} · {formatTimestamp(message.createdAt)}
        </span>
      </div>
    </li>
  );
}

import { Tier } from "@/backend";
import { useSubscription } from "@/hooks/useQueries";
import { TIER_LABEL } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useInternetIdentity } from "@caffeineai/core-infrastructure";
import { useQueryClient } from "@tanstack/react-query";
import { LogIn, LogOut, ShieldCheck } from "lucide-react";

function shortPrincipal(text: string): string {
  return text.length > 12 ? `${text.slice(0, 5)}…${text.slice(-4)}` : text;
}

export function AccountControl({ className }: { className?: string }) {
  const { identity, login, clear, isInitializing, isLoggingIn, isLoginError } =
    useInternetIdentity();
  const queryClient = useQueryClient();
  const { data: subscription } = useSubscription();

  const principal =
    identity && !identity.getPrincipal().isAnonymous()
      ? identity.getPrincipal().toText()
      : null;

  if (!principal) {
    return (
      <div className={cn("flex flex-col items-end gap-1", className)}>
        <button
          type="button"
          data-ocid="auth.button"
          onClick={() => login()}
          disabled={isInitializing || isLoggingIn}
          className="inline-flex h-9 items-center gap-2 rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground transition-smooth hover:bg-primary/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:opacity-60"
        >
          <LogIn className="size-4" aria-hidden="true" />
          {isInitializing
            ? "Loading…"
            : isLoggingIn
              ? "Signing in…"
              : "Sign in"}
        </button>
        {isLoginError && (
          <p
            role="alert"
            data-ocid="auth.error_state"
            className="text-[11px] text-destructive"
          >
            Sign-in did not complete. Try again.
          </p>
        )}
      </div>
    );
  }

  const tier = subscription?.tier ?? Tier.free;

  return (
    <div className={cn("flex items-center gap-3", className)}>
      <div className="hidden flex-col items-end leading-tight sm:flex">
        <span className="flex items-center gap-1.5 text-xs font-medium text-foreground">
          <ShieldCheck className="size-3.5 text-primary" aria-hidden="true" />
          {TIER_LABEL[tier]} account
        </span>
        <span className="readout text-[11px] text-muted-foreground">
          {shortPrincipal(principal)}
        </span>
      </div>
      <button
        type="button"
        data-ocid="auth.logout_button"
        aria-label="Sign out"
        onClick={() => {
          void queryClient.cancelQueries();
          queryClient.clear();
          clear();
        }}
        className="inline-flex size-9 items-center justify-center rounded-md border border-border bg-secondary text-secondary-foreground transition-smooth hover:bg-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <LogOut className="size-4" aria-hidden="true" />
      </button>
    </div>
  );
}

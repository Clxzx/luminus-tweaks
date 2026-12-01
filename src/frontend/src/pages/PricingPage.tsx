import { SubscriptionStatus, Tier } from "@/backend";
import { RequireSignIn, SignInButton } from "@/components/InternetIdentity";
import { PageHeader } from "@/components/PageHeader";
import { AccountStatusPanel } from "@/components/pricing/AccountStatusPanel";
import { TierCard } from "@/components/pricing/TierCard";
import { TIER_PLANS } from "@/components/pricing/tiers";
import { useStripeConfigured } from "@/components/pricing/useStripeConfigured";
import { useTierCheckout } from "@/components/pricing/useTierCheckout";
import { useSubscription } from "@/hooks/useQueries";
import { AlertTriangle, Loader2 } from "lucide-react";
import { useState } from "react";

function PricingContent() {
  const { data: subscription, isLoading } = useSubscription();
  const { data: stripeConfigured, isLoading: stripeLoading } =
    useStripeConfigured();
  const checkout = useTierCheckout();
  const [error, setError] = useState<string | null>(null);
  const [demoTier, setDemoTier] = useState<Tier | null>(null);

  const demoMode = stripeConfigured === false;
  const currentTier = demoTier ?? subscription?.tier ?? Tier.free;
  const status = demoTier
    ? demoTier === Tier.lifetime
      ? SubscriptionStatus.lifetime
      : SubscriptionStatus.active
    : (subscription?.status ?? SubscriptionStatus.none);

  const handleSelect = (tier: Tier) => {
    setError(null);
    if (demoMode) {
      setDemoTier(tier);
      return;
    }
    checkout.mutate(tier, {
      onSuccess: (session) => {
        window.location.href = session.url;
      },
      onError: (err) => {
        setError(
          err instanceof Error
            ? err.message
            : "Could not start checkout. Please try again.",
        );
      },
    });
  };

  if (isLoading || stripeLoading) {
    return (
      <output
        data-ocid="pricing.loading_state"
        className="flex items-center gap-2 text-sm text-muted-foreground"
      >
        <Loader2 className="size-4 animate-spin" aria-hidden="true" />
        Loading your plan…
      </output>
    );
  }

  return (
    <div className="space-y-8">
      <AccountStatusPanel
        tier={currentTier}
        status={status}
        renewsAt={demoTier ? undefined : subscription?.renewsAt}
        demoMode={demoMode}
      />

      {demoMode && (
        <div
          data-ocid="pricing.demo_banner"
          className="flex items-start gap-3 rounded-lg border border-warning/40 bg-warning/10 p-4"
        >
          <AlertTriangle
            className="mt-0.5 size-5 shrink-0 text-warning"
            aria-hidden="true"
          />
          <div className="space-y-1">
            <p className="text-sm font-semibold text-foreground">
              Payment processing isn't configured
            </p>
            <p className="text-sm text-muted-foreground">
              Checkout is unavailable right now. Select any tier below to
              preview it in demo mode and explore the rest of the app — no
              payment is taken.
            </p>
          </div>
        </div>
      )}

      {error && (
        <p
          role="alert"
          data-ocid="pricing.error_state"
          className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive"
        >
          {error}
        </p>
      )}

      <section
        aria-label="Plans"
        className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4"
      >
        {TIER_PLANS.map((plan) => (
          <TierCard
            key={plan.tier}
            plan={plan}
            currentTier={currentTier}
            isPending={checkout.isPending && checkout.variables === plan.tier}
            disabled={checkout.isPending}
            onSelect={handleSelect}
          />
        ))}
      </section>

      <p className="text-center text-xs text-muted-foreground">
        Prices in USD. Monthly plans renew automatically; Lifetime is a single
        one-time payment. Cancel any time.
      </p>
    </div>
  );
}

export default function PricingPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Plans"
        title="Pricing & Account"
        description="Compare tiers, see what each unlocks, and manage your plan. Free is capped at 10 activations; Lifetime is a one-time payment."
      />
      <RequireSignIn
        fallback={
          <section
            data-ocid="pricing.signin_panel"
            className="flex flex-col items-center gap-4 rounded-lg border border-border bg-card p-10 text-center shadow-subtle"
          >
            <h2 className="font-display text-xl font-semibold text-foreground">
              Sign in to view your plan
            </h2>
            <p className="max-w-md text-sm text-muted-foreground">
              Sign in with Internet Identity to see your current tier and
              upgrade.
            </p>
            <SignInButton className="inline-flex h-10 items-center justify-center rounded-md bg-primary px-5 text-sm font-semibold text-primary-foreground transition-smooth hover:bg-primary/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:opacity-60" />
          </section>
        }
      >
        <PricingContent />
      </RequireSignIn>
    </div>
  );
}

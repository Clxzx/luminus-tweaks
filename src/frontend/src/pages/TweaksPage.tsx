import { Tier, type Tweak, type TweakCategory } from "@/backend";
import { createActor } from "@/backend";
import { PageHeader } from "@/components/PageHeader";
import { TweakCard, type TweakPhase } from "@/components/tweaks/TweakCard";
import { TweakFilters } from "@/components/tweaks/TweakFilters";
import { isTweakCategory } from "@/components/tweaks/tweakMeta";
import { Button } from "@/components/ui/button";
import {
  useActivateTweak,
  useActivationAllowance,
  useActivations,
  useDeactivateTweak,
  useSubscription,
} from "@/hooks/useQueries";
import { TIER_LABEL } from "@/lib/format";
import { useActor, useInternetIdentity } from "@caffeineai/core-infrastructure";
import { useQuery } from "@tanstack/react-query";
import { Link, useNavigate, useSearch } from "@tanstack/react-router";
import { ArrowRight, Lock, SlidersHorizontal } from "lucide-react";
import { useMemo, useState } from "react";

type CategoryFilter = TweakCategory | "all";

function useTweaks() {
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

function matchesQuery(tweak: Tweak, needle: string): boolean {
  if (!needle) return true;
  const haystack = [
    tweak.name,
    tweak.command,
    tweak.description,
    tweak.expectedEffect,
  ]
    .join(" ")
    .toLowerCase();
  return haystack.includes(needle);
}

function CardSkeleton() {
  return (
    <div className="flex flex-col gap-4 rounded-lg border border-border bg-card p-5">
      <div className="h-3 w-24 rounded bg-muted" />
      <div className="h-5 w-3/4 rounded bg-muted" />
      <div className="h-12 w-full rounded bg-muted" />
      <div className="h-10 w-full rounded bg-muted" />
      <div className="h-8 w-24 self-end rounded bg-muted" />
    </div>
  );
}

export default function TweaksPage() {
  const search = useSearch({ from: "/" });
  const navigate = useNavigate({ from: "/" });
  const { identity } = useInternetIdentity();
  const isSignedIn = !!identity && !identity.getPrincipal().isAnonymous();

  const { data: tweaks, isLoading, isError, refetch } = useTweaks();
  const { data: subscription } = useSubscription();
  const { data: allowance } = useActivationAllowance();
  const { data: activations } = useActivations();
  const activate = useActivateTweak();
  const deactivate = useDeactivateTweak();

  const [phases, setPhases] = useState<Record<string, TweakPhase>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});

  const userTier = subscription?.tier ?? Tier.free;
  const activeIds = useMemo(
    () => new Set((activations ?? []).map((id) => id.toString())),
    [activations],
  );

  const used = allowance ? Number(allowance.activationCount) : 0;
  const limit =
    allowance?.activationLimit !== undefined
      ? Number(allowance.activationLimit)
      : null;
  const atCap = limit !== null && used >= limit;

  const query = search.q ?? "";
  const category: CategoryFilter =
    search.category && isTweakCategory(search.category)
      ? search.category
      : "all";

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return (tweaks ?? []).filter(
      (tweak) =>
        (category === "all" || tweak.category === category) &&
        matchesQuery(tweak, needle),
    );
  }, [tweaks, category, query]);

  const setQuery = (value: string) => {
    void navigate({
      search: (prev) => ({ ...prev, q: value || undefined }),
      replace: true,
    });
  };

  const setCategory = (value: CategoryFilter) => {
    void navigate({
      search: (prev) => ({
        ...prev,
        category: value === "all" ? undefined : value,
      }),
      replace: true,
    });
  };

  const handleActivate = (tweak: Tweak) => {
    const key = tweak.id.toString();
    setErrors((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
    setPhases((prev) => ({ ...prev, [key]: "applying" }));
    activate.mutate(tweak.id, {
      onSuccess: () => {
        setPhases((prev) => ({ ...prev, [key]: "success" }));
      },
      onError: (error) => {
        setPhases((prev) => ({ ...prev, [key]: "error" }));
        setErrors((prev) => ({
          ...prev,
          [key]:
            error instanceof Error && error.message
              ? error.message
              : "Activation failed. Please try again.",
        }));
      },
    });
  };

  const handleDeactivate = (tweak: Tweak) => {
    const key = tweak.id.toString();
    setPhases((prev) => ({ ...prev, [key]: "applying" }));
    deactivate.mutate(tweak.id, {
      onSuccess: () => {
        setPhases((prev) => ({ ...prev, [key]: "idle" }));
      },
      onError: (error) => {
        setPhases((prev) => ({ ...prev, [key]: "error" }));
        setErrors((prev) => ({
          ...prev,
          [key]:
            error instanceof Error && error.message
              ? error.message
              : "Deactivation failed. Please try again.",
        }));
      },
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Optimization"
        title="Tweak Library"
        description="Real Windows performance changes, each with its exact command, expected effect and risk level."
        actions={
          <div className="flex flex-col items-start gap-1 rounded-md border border-border bg-card px-3 py-2 sm:items-end">
            <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
              Activations used
            </span>
            <span className="readout text-sm font-semibold text-foreground">
              {allowance ? (
                limit === null ? (
                  <span className="text-primary">{used} · Unlimited</span>
                ) : (
                  <>
                    <span className="text-primary">{used}</span>
                    <span className="text-muted-foreground"> / {limit}</span>
                  </>
                )
              ) : (
                <span className="text-muted-foreground">—</span>
              )}
            </span>
          </div>
        }
      />

      {!isSignedIn && (
        <div
          data-ocid="tweak.signin_notice"
          className="flex flex-col gap-2 rounded-lg border border-border bg-card px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
        >
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <Lock className="size-4 text-primary" aria-hidden="true" />
            Sign in with Internet Identity to activate tweaks and track your
            allowance.
          </p>
          <span className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
            Browse freely · sign in to apply
          </span>
        </div>
      )}

      {atCap && (
        <div
          data-ocid="tweak.cap_notice"
          className="flex flex-col gap-3 rounded-lg border border-warning/40 bg-warning/10 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
        >
          <p className="text-sm text-foreground">
            You have used all {limit} activations on the {TIER_LABEL[userTier]}{" "}
            plan. Upgrade to keep applying tweaks.
          </p>
          <Button asChild size="sm" data-ocid="tweak.upgrade_button">
            <Link to="/pricing">
              View plans
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </Button>
        </div>
      )}

      <TweakFilters
        query={query}
        category={category}
        onQueryChange={setQuery}
        onCategoryChange={setCategory}
        resultCount={filtered.length}
      />

      {isLoading ? (
        <div
          data-ocid="tweak.loading_state"
          className="grid gap-4 md:grid-cols-2 xl:grid-cols-3"
        >
          {Array.from({ length: 6 }, (_, i) => `skeleton-${i}`).map((id) => (
            <CardSkeleton key={id} />
          ))}
        </div>
      ) : isError ? (
        <div
          data-ocid="tweak.error_state"
          className="flex flex-col items-start gap-3 rounded-lg border border-destructive/40 bg-destructive/10 p-6"
        >
          <p className="text-sm text-destructive">
            The tweak catalog could not be loaded.
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            data-ocid="tweak.retry_button"
            onClick={() => void refetch()}
          >
            Retry
          </Button>
        </div>
      ) : filtered.length === 0 ? (
        <div
          data-ocid="tweak.empty_state"
          className="flex flex-col items-center gap-3 rounded-lg border border-dashed border-border bg-card px-6 py-14 text-center"
        >
          <span className="flex size-11 items-center justify-center rounded-md border border-border bg-background text-muted-foreground">
            <SlidersHorizontal className="size-5" aria-hidden="true" />
          </span>
          <div className="space-y-1">
            <h2 className="font-display text-lg font-semibold text-foreground">
              No tweaks match your filters
            </h2>
            <p className="text-sm text-muted-foreground">
              Try a different search term or category.
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            data-ocid="tweak.reset_filters_button"
            onClick={() => {
              setQuery("");
              setCategory("all");
            }}
          >
            Reset filters
          </Button>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((tweak, index) => {
            const key = tweak.id.toString();
            return (
              <TweakCard
                key={key}
                tweak={tweak}
                index={index}
                userTier={userTier}
                isActive={activeIds.has(key)}
                phase={phases[key] ?? "idle"}
                errorMessage={errors[key]}
                canActivate={isSignedIn && !atCap}
                isPending={activate.isPending || deactivate.isPending}
                onActivate={() => handleActivate(tweak)}
                onDeactivate={() => handleDeactivate(tweak)}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}

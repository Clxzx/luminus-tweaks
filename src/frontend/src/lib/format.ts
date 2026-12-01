import { Tier } from "@/backend";

/** Motoko Time.now() values are nanosecond bigints. */
export function timestampToDate(timestamp: bigint): Date | null {
  const date = new Date(Number(timestamp / 1_000_000n));
  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatTimestamp(timestamp: bigint): string {
  const date = timestampToDate(timestamp);
  if (!date) return "Unavailable";
  return date.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatRelative(timestamp: bigint): string {
  const date = timestampToDate(timestamp);
  if (!date) return "Unavailable";
  const diffMs = Date.now() - date.getTime();
  const minutes = Math.round(diffMs / 60_000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} h ago`;
  const days = Math.round(hours / 24);
  return `${days} d ago`;
}

export function formatMbps(value: number): string {
  return value.toFixed(1);
}

export function formatCount(value: bigint | number): string {
  return value.toString();
}

export const TIER_LABEL: Record<Tier, string> = {
  [Tier.free]: "Free",
  [Tier.plus]: "Plus",
  [Tier.pro]: "Pro",
  [Tier.lifetime]: "Lifetime",
};

export const TIER_RANK: Record<Tier, number> = {
  [Tier.free]: 0,
  [Tier.plus]: 1,
  [Tier.pro]: 2,
  [Tier.lifetime]: 3,
};

/** True when the user's tier unlocks a tweak that requires `minTier`. */
export function tierUnlocks(userTier: Tier, minTier: Tier): boolean {
  return TIER_RANK[userTier] >= TIER_RANK[minTier];
}

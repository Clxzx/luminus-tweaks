import { Tier } from "@/backend";

export type TierPlan = {
  tier: Tier;
  name: string;
  /** Headline price, e.g. "$5". */
  price: string;
  /** Cadence label under the price. */
  cadence: string;
  /** Short positioning line. */
  tagline: string;
  /** What the tier unlocks, shown as a checklist. */
  features: string[];
  /** Highlighted as the recommended plan. */
  featured: boolean;
  /** One-time purchase rather than a recurring plan. */
  oneTime: boolean;
};

export const TIER_PLANS: TierPlan[] = [
  {
    tier: Tier.free,
    name: "Free",
    price: "$0",
    cadence: "forever",
    tagline: "Try the console and apply safe tweaks.",
    features: [
      "Safe-risk tweaks only",
      "10 tweak activations total",
      "Network speed tester",
      "Device scan & recommendations",
    ],
    featured: false,
    oneTime: false,
  },
  {
    tier: Tier.plus,
    name: "Plus",
    price: "$5",
    cadence: "per month",
    tagline: "Unlock the moderate-risk tuning set.",
    features: [
      "Safe + moderate-risk tweaks",
      "Unlimited activations",
      "Network speed tester",
      "Device scan & recommendations",
    ],
    featured: false,
    oneTime: false,
  },
  {
    tier: Tier.pro,
    name: "Pro",
    price: "$20",
    cadence: "per month",
    tagline: "Every tweak plus the built-in AI assistant.",
    features: [
      "All risk levels, including advanced",
      "Unlimited activations",
      "AI assistant tab",
      "Network speed tester",
      "Device scan & recommendations",
    ],
    featured: true,
    oneTime: false,
  },
  {
    tier: Tier.lifetime,
    name: "Lifetime",
    price: "$50",
    cadence: "one-time payment",
    tagline: "Pay once, keep everything forever.",
    features: [
      "All risk levels, including advanced",
      "Unlimited activations",
      "AI assistant tab",
      "Never renews — no subscription",
      "Device scan & recommendations",
    ],
    featured: false,
    oneTime: true,
  },
];

export const PAID_TIERS: Tier[] = [Tier.plus, Tier.pro, Tier.lifetime];

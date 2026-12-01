import { type CheckoutRequest, type Tier, createActor } from "@/backend";
import { useActor } from "@caffeineai/core-infrastructure";
import { useMutation, useQueryClient } from "@tanstack/react-query";

/** Starts a Stripe checkout for a paid tier and returns the hosted URL. */
export function useTierCheckout() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (tier: Tier) => {
      if (!actor) throw new Error("Backend is not ready");
      const baseUrl = `${window.location.protocol}//${window.location.host}`;
      const request: CheckoutRequest = {
        tier,
        successUrl: `${baseUrl}/pricing?checkout=success`,
        cancelUrl: `${baseUrl}/pricing?checkout=cancelled`,
      };
      const session = await actor.createTierCheckout(request);
      if (!session?.url) {
        throw new Error("Checkout session is missing a URL");
      }
      return session;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["subscription"] });
    },
  });
}

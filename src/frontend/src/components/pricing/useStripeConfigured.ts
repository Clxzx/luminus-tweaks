import { createActor } from "@/backend";
import { useActor } from "@caffeineai/core-infrastructure";
import { useQuery } from "@tanstack/react-query";

/** Whether Stripe payment processing is configured on the backend. */
export function useStripeConfigured() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["stripeConfigured"],
    queryFn: async () => {
      if (!actor) throw new Error("Backend is not ready");
      return actor.isStripeConfigured();
    },
    enabled: !!actor && !isFetching,
  });
}

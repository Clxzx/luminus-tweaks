import { createActor } from "@/backend";
import { useActor } from "@caffeineai/core-infrastructure";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

const SPEED_TEST_HISTORY_LIMIT = 20n;

export function useSubscription() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["subscription"],
    queryFn: async () => {
      if (!actor) throw new Error("Backend is not ready");
      return actor.getSubscription();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useActivationAllowance() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["activationAllowance"],
    queryFn: async () => {
      if (!actor) throw new Error("Backend is not ready");
      return actor.getActivationAllowance();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useActivations() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["activations"],
    queryFn: async () => {
      if (!actor) throw new Error("Backend is not ready");
      return actor.getActivations();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useLatestScan() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["latestScan"],
    queryFn: async () => {
      if (!actor) throw new Error("Backend is not ready");
      return actor.getLatestScan();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useSpeedTestHistory(limit: bigint = SPEED_TEST_HISTORY_LIMIT) {
  const { actor, isFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["speedTestHistory", limit.toString()],
    queryFn: async () => {
      if (!actor) throw new Error("Backend is not ready");
      return actor.getSpeedTestHistory(limit);
    },
    enabled: !!actor && !isFetching,
  });
}

export function useChatHistory() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery({
    queryKey: ["chatHistory"],
    queryFn: async () => {
      if (!actor) throw new Error("Backend is not ready");
      return actor.getChatHistory();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useActivateTweak() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (tweakId: bigint) => {
      if (!actor) throw new Error("Backend is not ready");
      return actor.activateTweak(tweakId);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["activations"] });
      void queryClient.invalidateQueries({ queryKey: ["activationAllowance"] });
    },
  });
}

export function useDeactivateTweak() {
  const { actor } = useActor(createActor);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (tweakId: bigint) => {
      if (!actor) throw new Error("Backend is not ready");
      return actor.deactivateTweak(tweakId);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["activations"] });
      void queryClient.invalidateQueries({ queryKey: ["activationAllowance"] });
    },
  });
}

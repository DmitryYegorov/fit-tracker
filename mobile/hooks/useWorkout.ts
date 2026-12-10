import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { workoutApi, AddSetPayload } from "@/api/workout";

export const WORKOUT_KEYS = {
  programs: ["workout", "programs"] as const,
  session: (id: string) => ["workout", "session", id] as const,
};

export function useUserPrograms() {
  return useQuery({
    queryKey: WORKOUT_KEYS.programs,
    queryFn: workoutApi.getUserPrograms,
  });
}

export function useActivateProgram() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (programId: string) => workoutApi.activateProgram(programId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: WORKOUT_KEYS.programs });
    },
  });
}

export function useStartSession() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: workoutApi.startSession,
    onSuccess: (data) => {
      queryClient.setQueryData(["workout", "session", data.sessionId], data);
    },
  });
}

export function useAddSet(sessionId: string) {
  return useMutation({
    mutationFn: (payload: AddSetPayload) =>
      workoutApi.addSet(sessionId, payload),
  });
}

export function useFinishSession(sessionId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => workoutApi.finishSession(sessionId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: WORKOUT_KEYS.programs });
    },
    onError: (error) => {
      console.error("Failed to finish session", error);
    },
  });
}

export function useActiveSession() {
  return useQuery({
    queryKey: ["workout", "session", "active"],
    queryFn: workoutApi.getActiveSession,
  });
}

export function useRecentSets() {
  return useQuery({
    queryKey: ["workout", "recent"],
    queryFn: workoutApi.getRecentSets,
  });
}

export function useUserStats() {
  return useQuery({
    queryKey: ["workout", "stats"],
    queryFn: workoutApi.getUserStats,
  });
}

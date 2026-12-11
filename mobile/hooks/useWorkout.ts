import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { workoutApi, AddSetPayload } from "@/api/workout";
import { queryClient } from "@/lib/queryClient";

export const WORKOUT_KEYS = {
  programs: ["workout", "programs"] as const,
  session: (id: string) => ["workout", "session", id] as const,
  activeSession: ["workout", "session", "active"] as const,
  recentSets: ["workout", "recent"] as const,
  stats: ["workout", "stats"] as const,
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
      queryClient.setQueryData(WORKOUT_KEYS.session(data.sessionId), data);
      queryClient.invalidateQueries({ queryKey: WORKOUT_KEYS.activeSession });
    },
  });
}

export function useSessionDetails(sessionId: string) {
  return useQuery({
    queryKey: WORKOUT_KEYS.session(sessionId),
    queryFn: () => workoutApi.getSessionDetails(sessionId),
    enabled: !!sessionId,
  });
}

export function useAddSet(sessionId: string) {
  return useMutation({
    mutationFn: (payload: AddSetPayload) =>
      workoutApi.addSet(sessionId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: WORKOUT_KEYS.session(sessionId),
      });
    },
  });
}

export function useFinishSession(sessionId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => workoutApi.finishSession(sessionId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: WORKOUT_KEYS.programs });
      queryClient.invalidateQueries({ queryKey: WORKOUT_KEYS.activeSession });
      queryClient.invalidateQueries({ queryKey: WORKOUT_KEYS.recentSets });
      queryClient.invalidateQueries({ queryKey: WORKOUT_KEYS.stats });
    },
    onError: (error) => {
      console.error("Failed to finish session", error);
    },
  });
}

export function useActiveSession() {
  return useQuery({
    queryKey: WORKOUT_KEYS.activeSession,
    queryFn: workoutApi.getActiveSession,
  });
}

export function useRecentSets() {
  return useQuery({
    queryKey: WORKOUT_KEYS.recentSets,
    queryFn: workoutApi.getRecentSets,
  });
}

export function useUserStats() {
  return useQuery({
    queryKey: WORKOUT_KEYS.stats,
    queryFn: workoutApi.getUserStats,
  });
}

export function useDeleteSession(sessionId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => workoutApi.deleteSession(sessionId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: WORKOUT_KEYS.activeSession });
      queryClient.invalidateQueries({ queryKey: WORKOUT_KEYS.programs });
    },
  });
}

export function useWorkoutHistory() {
  return useQuery({
    queryKey: ["workout", "history"],
    queryFn: workoutApi.getHistory,
  });
}

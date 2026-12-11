import { apiRequest } from "./client";

export type UserProgram = {
  programId: string;
  name: string;
  isActive: boolean;
  totalSprints: number;
  currentSprint: number;
  currentDayNumber: number;
  totalDays: number;
};

export type SetDetails = {
  setNumber: number;
  weight: number | null;
  reps: number;
};

export type ExerciseInDay = {
  exerciseId: string;
  name: string;
  muscleGroup: string | null;
  setsMin: number;
  setsMax: number | null;
  repsMin: number;
  repsMax: number | null;
  lastNotes: string;
  completedSets: SetDetails[];
};

export type StartSessionResponse = {
  sessionId: string;
  programDayId: string;
  dayNumber: number;
  exercises: ExerciseInDay[];
};

export type AddSetPayload = {
  exerciseId: string;
  setNumber: number;
  weight: number | null;
  reps: number;
  restTimeSeconds?: number;
  notes?: string;
};

export type WorkoutSet = {
  id: string;
  sessionId: string;
  exerciseId: string;
  setNumber: number;
  weight: number | null;
  reps: number;
  restTimeSeconds: number;
  completedAt: string;
};

type RawUserProgram = {
  program_id: string;
  name: string;
  is_active: boolean;
  total_sprints: number;
  current_sprint: number;
  current_day_number: number;
  total_days: number;
};

type RawSetDetails = {
  set_number: number;
  weight: number | null;
  reps: number;
};

type RawExerciseInDay = {
  exercise_id: string;
  name: string;
  muscle_group: string | null;
  sets_min: number;
  sets_max: number | null;
  reps_min: number;
  reps_max: number | null;
  last_notes: string;
  completed_sets: RawSetDetails[] | null;
};

type RawStartSessionResponse = {
  session_id: string;
  program_day_id: string;
  day_number: number;
  exercises: RawExerciseInDay[];
};

type RawWorkoutSet = {
  id: string;
  session_id: string;
  exercise_id: string;
  set_number: number;
  weight: number | null;
  reps: number;
  rest_time_seconds: number;
  completed_at: string;
};

export type ActiveSession = {
  id: string;
  userId: string;
  programId: string | null;
  programDayId: string | null;
  startedAt: string;
  finishedAt: string | null;
};

export type RecentSet = {
  exerciseName: string;
  setsCount: number;
  reps: number;
  weight: number | null;
};

export type UserStats = {
  totalWorkouts: number;
  streakDays: number;
  totalVolume: number;
};

type RawUserStats = {
  total_workouts: number;
  streak_days: number;
  total_volume: number;
};

type RawRecentSet = {
  exercise_name: string;
  sets_count: number;
  reps: number;
  weight: number | null;
};

type RawActiveSession = {
  id: string;
  user_id: string;
  program_id: string | null;
  program_day_id: string | null;
  started_at: string;
  finished_at: string | null;
};

export type WorkoutHistoryItem = {
  sessionId: string;
  programName: string;
  startedAt: string;
  finishedAt: string;
  exercisesCount: number;
  totalSets: number;
  totalVolume: number;
};

type RawWorkoutHistoryItem = {
  session_id: string;
  program_name: string;
  started_at: string;
  finished_at: string;
  exercises_count: number;
  total_sets: number;
  total_volume: number;
};

const mapUserProgram = (raw: RawUserProgram): UserProgram => ({
  programId: raw.program_id,
  name: raw.name,
  isActive: raw.is_active,
  totalSprints: raw.total_sprints,
  currentSprint: raw.current_sprint,
  currentDayNumber: raw.current_day_number,
  totalDays: raw.total_days,
});

const mapExerciseInDay = (raw: RawExerciseInDay): ExerciseInDay => ({
  exerciseId: raw.exercise_id,
  name: raw.name,
  muscleGroup: raw.muscle_group,
  setsMin: raw.sets_min,
  setsMax: raw.sets_max,
  repsMin: raw.reps_min,
  repsMax: raw.reps_max,
  lastNotes: raw.last_notes,
  completedSets: (raw.completed_sets || []).map((s) => ({
    setNumber: s.set_number,
    weight: s.weight,
    reps: s.reps,
  })),
});

const mapStartSession = (
  raw: RawStartSessionResponse,
): StartSessionResponse => ({
  sessionId: raw.session_id,
  programDayId: raw.program_day_id,
  dayNumber: raw.day_number,
  exercises: raw.exercises.map(mapExerciseInDay),
});

const mapWorkoutSet = (raw: RawWorkoutSet): WorkoutSet => ({
  id: raw.id,
  sessionId: raw.session_id,
  exerciseId: raw.exercise_id,
  setNumber: raw.set_number,
  weight: raw.weight,
  reps: raw.reps,
  restTimeSeconds: raw.rest_time_seconds,
  completedAt: raw.completed_at,
});

const mapRecentSet = (raw: RawRecentSet): RecentSet => ({
  exerciseName: raw.exercise_name,
  setsCount: raw.sets_count,
  reps: raw.reps,
  weight: raw.weight,
});

const mapActiveSession = (raw: RawActiveSession): ActiveSession => ({
  id: raw.id,
  userId: raw.user_id,
  programId: raw.program_id,
  programDayId: raw.program_day_id,
  startedAt: raw.started_at,
  finishedAt: raw.finished_at,
});

const mapWorkoutHistoryItem = (
  raw: RawWorkoutHistoryItem,
): WorkoutHistoryItem => ({
  sessionId: raw.session_id,
  programName: raw.program_name,
  startedAt: raw.started_at,
  finishedAt: raw.finished_at,
  exercisesCount: raw.exercises_count,
  totalSets: raw.total_sets,
  totalVolume: raw.total_volume,
});

export const workoutApi = {
  getUserPrograms: async (): Promise<UserProgram[]> => {
    const raw = await apiRequest<RawUserProgram[]>("/workout/programs", {
      method: "GET",
    });
    return raw.map(mapUserProgram);
  },

  activateProgram: async (programId: string): Promise<void> => {
    return apiRequest<void>(`/workout/programs/${programId}/activate`, {
      method: "POST",
    });
  },

  startSession: async (): Promise<StartSessionResponse> => {
    const raw = await apiRequest<RawStartSessionResponse>(
      "/workout/sessions/start",
      { method: "POST" },
    );
    return mapStartSession(raw);
  },

  addSet: async (
    sessionId: string,
    payload: AddSetPayload,
  ): Promise<WorkoutSet> => {
    const raw = await apiRequest<RawWorkoutSet>(
      `/workout/sessions/${sessionId}/sets`,
      {
        method: "POST",
        body: {
          exercise_id: payload.exerciseId,
          set_number: payload.setNumber,
          weight: payload.weight,
          reps: payload.reps,
          rest_time_seconds: payload.restTimeSeconds ?? 60,
          notes: payload.notes ?? "",
        },
      },
    );
    return mapWorkoutSet(raw);
  },

  finishSession: async (sessionId: string): Promise<void> => {
    return apiRequest<void>(`/workout/sessions/${sessionId}/finish`, {
      method: "POST",
    });
  },

  getActiveSession: async (): Promise<ActiveSession | null> => {
    const raw = await apiRequest<RawActiveSession | null>(
      "/workout/sessions/active",
      {
        method: "GET",
      },
    );
    return raw ? mapActiveSession(raw) : null;
  },

  getRecentSets: async (): Promise<RecentSet[]> => {
    const raw = await apiRequest<RawRecentSet[]>("/workout/recent-sets", {
      method: "GET",
    });
    return raw.map(mapRecentSet);
  },

  getUserStats: async (): Promise<UserStats> => {
    const raw = await apiRequest<RawUserStats>("/workout/stats", {
      method: "GET",
    });
    return {
      totalWorkouts: raw.total_workouts,
      streakDays: raw.streak_days,
      totalVolume: raw.total_volume,
    };
  },

  getSessionDetails: async (
    sessionId: string,
  ): Promise<StartSessionResponse> => {
    const raw = await apiRequest<RawStartSessionResponse>(
      `/workout/sessions/${sessionId}`,
      { method: "GET" },
    );
    return mapStartSession(raw);
  },

  deleteSession: async (sessionId: string): Promise<void> => {
    return apiRequest<void>(`/workout/sessions/${sessionId}`, {
      method: "DELETE",
    });
  },

  getHistory: async (): Promise<WorkoutHistoryItem[]> => {
    const raw = await apiRequest<RawWorkoutHistoryItem[]>("/workout/history", {
      method: "GET",
    });
    return raw.map(mapWorkoutHistoryItem);
  },
};

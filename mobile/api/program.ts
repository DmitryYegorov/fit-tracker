// api/programs.ts
import { apiRequest } from "./client";

export type CreateDayExercisePayload = {
  exerciseId: string;
  setsMin: number;
  setsMax?: number;
  repsMin: number;
  repsMax?: number;
};

export type CreateDayPayload = {
  dayNumber: number;
  notes?: string;
  exercises: CreateDayExercisePayload[];
};

export type CreateProgramPayload = {
  name: string;
  description?: string;
  isActive: boolean;
  days: CreateDayPayload[];
};

type ProgramResponse = {
  id: string;
  name: string;
  description?: string;
  isActive: boolean;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
};

export const programsApi = {
  create: async (payload: CreateProgramPayload): Promise<ProgramResponse> => {
    const response = await apiRequest<ProgramResponse>("/programs", {
      method: "POST",
      body: payload,
    });
    return response;
  },
};

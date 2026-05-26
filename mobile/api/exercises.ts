import { apiRequest } from "./client";

export type Exercise = {
  id: string;
  name: string;
  muscleGroup: string;
  description?: string;
  equipment?: string;
  setsMin?: number;
  setsMax?: number;
  repsMin?: number;
  repsMax?: number;
};

export const exercisesApi = {
  getExercises: async (): Promise<Exercise[]> => {
    const response = await apiRequest<Exercise[]>("/exercises", {
      method: "GET",
    });
    return response;
  },
};

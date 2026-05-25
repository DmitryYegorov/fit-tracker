import { apiRequest } from "./client";

export type ExerciseListResponse = {
  id: string;
  name: string;
  muscleGroup: string;
  equipment: string;
  description: string;
  createdBy: string;
};

export const exercisesApi = {
  getExercises: async (token: string): Promise<ExerciseListResponse[]> => {
    const response = await apiRequest("/exercises", {
      method: "GET",
      token,
    });
    return response.json();
  },
};

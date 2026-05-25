import { exercisesApi } from "@/api/exercises";
import { useAuthStore } from "@/app/store/authStore";
import { useQuery } from "@tanstack/react-query";

export function useExercises() {
  const token = useAuthStore((state) => state.token);

  return useQuery({
    queryKey: ["exercises"],
    queryFn: async () => {
      const response = await exercisesApi.getExercises(token!);
      return response;
    },
  });
}

import { useMutation, useQuery } from "@tanstack/react-query";
import { router } from "expo-router";
import {
  CreateDayExercisePayload,
  CreateProgramPayload,
  programsApi,
} from "@/api/program";
import {
  useProgramStore,
  type ProgramStore,
  type Program,
} from "@/app/store/programStore";

function mapProgramToPayload(program: Program): CreateProgramPayload {
  return {
    name: program.name,
    description: program.description,
    isActive: program.isActive,
    days: program.days.map((day) => ({
      dayNumber: day.dayNumber,
      notes: day.notes,
      exercises: day.exercises.map(
        (ex) =>
          ({
            exerciseId: ex.id,
            setsMin: ex.setsMin,
            repsMin: ex.repsMin,
            setsMax: ex.setsMax,
            repsMax: ex.repsMax,
          }) as CreateDayExercisePayload,
      ),
    })),
  };
}

export function useCreateProgram() {
  const programEntity = useProgramStore(
    (state: ProgramStore) => state.programEntity,
  );

  return useMutation({
    mutationFn: () => {
      if (!programEntity) throw new Error("no program");
      return programsApi.create(mapProgramToPayload(programEntity));
    },
    onSuccess: () => {
      router.replace("/(tabs)/programs");
    },
    onError: (error: Error) => {
      console.error("create program error:", error.message);
    },
  });
}

export function useFetchUserProgram() {
  return useQuery({
    queryKey: ["user-programs"],
    queryFn: () => programsApi.fetchUserPrograms(),
  });
}

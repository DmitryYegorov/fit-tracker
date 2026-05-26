import { useMutation } from "@tanstack/react-query";
import { router } from "expo-router";
import { programsApi } from "@/api/program";
import {
  useProgramStore,
  type ProgramStore,
  type Program,
} from "@/app/store/programStore";

function mapProgramToPayload(program: Program) {
  console.log("Mapping program to payload:", program);
  return {
    name: program.name,
    description: program.description,
    isActive: program.isActive,
    days: program.days.map((day) => ({
      dayNumber: day.dayNumber,
      notes: day.notes,
      exercises: day.exercises.map((ex) => ({
        exerciseId: ex.id,
        setsMin: ex.setsMin,
        repsMin: ex.repsMin,
      })),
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

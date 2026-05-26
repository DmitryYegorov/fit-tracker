import { PROGRAM, PROGRAM_DAY } from "@/shared/constants/entities-types";
import { getUniqueId } from "@/shared/utils/get-unique-id";
import { create } from "zustand";

export type Exercise = {
  id: string;
  name: string;
  muscleGroup: string;
  description?: string;
  equipment?: string;
  setsMin?: number;
  repsMin?: number;
  setsMax?: number;
  repsMax?: number;
};

export type Day = {
  id: string;
  dayNumber: number;
  notes?: string;
  exercises: Exercise[];
};

export type Program = {
  id: string;
  name: string;
  description?: string;
  days: Day[];
  isActive: boolean;
};

export type ProgramStore = {
  programEntity: Program | null;
  selectedExerciseIds: Record<string, string[]>;
  selectedDayId: string | null;

  setProgramEntity: (program: Program) => void;
  createDraftProgram: () => void;
  updateProgramEntityName: (name: string) => void;
  updateProgramEntityDescription: (description: string) => void;
  addExerciseToSelectedDay: (exercise: Exercise) => void;
  addDayToProgram: () => void;
  selectDay: (dayId: string) => void;
  getSelectedExercisesIds: () => string[];
  removeExerciseFromDay: (dayId: string, exerciseId: string) => void;
  updateExerciseInDay: (
    dayId: string,
    exerciseId: string,
    updates: Partial<Exercise>,
  ) => void;
};

export const useProgramStore = create<ProgramStore>((set, get) => ({
  programEntity: null,
  setProgramEntity: (program) => set({ programEntity: program }),

  // Creates a new draft program with a unique ID and default values
  selectedDayId: null,
  selectedExerciseIds: {},
  updateProgramEntityName: (name) =>
    set((state) => ({
      programEntity: state.programEntity
        ? { ...state.programEntity, name }
        : null,
    })),
  updateProgramEntityDescription: (description) =>
    set((state) => ({
      programEntity: state.programEntity
        ? { ...state.programEntity, description }
        : null,
    })),
  createDraftProgram: () => {
    const newProgram: Program = {
      id: getUniqueId(PROGRAM),
      name: "",
      description: "",
      days: [],
      isActive: false,
    };
    set({ programEntity: newProgram });
  },

  addDayToProgram: () => {
    const programEntity = get().programEntity;
    if (!programEntity) return;

    const newDay: Day = {
      id: getUniqueId(PROGRAM_DAY),
      dayNumber: programEntity.days.length + 1,
      exercises: [],
    };

    set({
      programEntity: {
        ...programEntity,
        days: [...programEntity.days, newDay],
      },
    });
  },

  selectDay: (dayId: string) => {
    set({ selectedDayId: dayId });
  },

  addExerciseToSelectedDay: (exercise: Exercise) => {
    const selectedDayId = get().selectedDayId;
    if (!selectedDayId) return;

    const programEntity = get().programEntity;
    if (!programEntity) return;

    const updatedDays = programEntity.days.map((day) => {
      if (day.id !== selectedDayId) return day;
      return { ...day, exercises: [...day.exercises, exercise] };
    });

    const prev = get().selectedExerciseIds;
    set({
      programEntity: { ...programEntity, days: updatedDays },
      selectedExerciseIds: {
        ...prev,
        [selectedDayId]: [...(prev[selectedDayId] ?? []), exercise.id],
      },
    });
  },

  removeExerciseFromDay: (dayId: string, exerciseId: string) => {
    const programEntity = get().programEntity;
    if (!programEntity) return;

    const updatedDays = programEntity.days.map((day) => {
      if (day.id !== dayId) return day;
      return {
        ...day,
        exercises: day.exercises.filter((ex) => ex.id !== exerciseId),
      };
    });

    const prev = get().selectedExerciseIds;
    set({
      programEntity: { ...programEntity, days: updatedDays },
      selectedExerciseIds: {
        ...prev,
        [dayId]: (prev[dayId] ?? []).filter((id) => id !== exerciseId),
      },
    });
  },

  getSelectedExercisesIds: () => {
    const selectedDayId = get().selectedDayId;
    if (!selectedDayId) return [];
    return get().selectedExerciseIds[selectedDayId] ?? [];
  },

  updateExerciseInDay: (
    dayId: string,
    exerciseId: string,
    updates: Partial<Exercise>,
  ) => {
    const programEntity = get().programEntity;
    if (!programEntity) return;

    const updatedDays = programEntity.days.map((day) => {
      if (day.id !== dayId) return day;
      return {
        ...day,
        exercises: day.exercises.map((ex) =>
          ex.id === exerciseId ? { ...ex, ...updates } : ex,
        ),
      };
    });

    set({ programEntity: { ...programEntity, days: updatedDays } });
  },
}));

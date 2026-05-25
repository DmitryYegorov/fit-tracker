import { create } from "zustand";

export type Exercise = {
  id: string;
  name: string;
  muscleGroup: string;
};

type ProgramStore = {
  selectedExercises: Exercise[];
  addExercise: (exercise: Exercise) => void;
  removeExercise: (id: string) => void;
  clearExercises: () => void;
};

export const useProgramStore = create<ProgramStore>((set) => ({
  selectedExercises: [],

  addExercise: (exercise) =>
    set((state) => ({
      selectedExercises: [...state.selectedExercises, exercise],
    })),

  removeExercise: (id) =>
    set((state) => ({
      selectedExercises: state.selectedExercises.filter((e) => e.id !== id),
    })),

  clearExercises: () => set({ selectedExercises: [] }),

  getSelectedExercises: () => {
    const { selectedExercises } = useProgramStore.getState();
    return selectedExercises;
  },
}));

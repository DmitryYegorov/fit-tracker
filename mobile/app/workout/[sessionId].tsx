import { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from "react-native";
import { useLocalSearchParams, router } from "expo-router";
import { useQueryClient } from "@tanstack/react-query";
import { useTheme } from "@/themes/theme-context";
import { Theme } from "@/themes/theme";
import { SafeAreaView } from "react-native-safe-area-context";
import Feather from "@expo/vector-icons/Feather";
import { WorkoutExerciseCard } from "@/app/features/workout/components/workout-exercise-card";
import { useAddSet, useFinishSession } from "@/hooks/useWorkout";
import { StartSessionResponse, ExerciseInDay } from "@/api/workout";
import { useRestTimer } from "@/hooks/useRestTimer";
import { RestTimerOverlay } from "../features/workout/components/rest-timer-overlay";

type ExerciseInputs = Record<
  string,
  { weight: string; reps: string; setNumber: number }
>;

export default function ActiveWorkoutScreen() {
  const { sessionId } = useLocalSearchParams<{ sessionId: string }>();
  const { theme } = useTheme();
  const styles = getStyles(theme);

  const queryClient = useQueryClient();
  const { mutate: finishSession, isPending: isFinishing } =
    useFinishSession(sessionId);

  const sessionData = queryClient.getQueryData<StartSessionResponse>([
    "workout",
    "session",
    sessionId,
  ]);

  const [inputs, setInputs] = useState<ExerciseInputs>({});

  useEffect(() => {
    if (sessionData) {
      const initial: ExerciseInputs = {};
      sessionData.exercises.forEach((ex) => {
        initial[ex.exerciseId] = { weight: "", reps: "", setNumber: 1 };
      });
      setInputs(initial);
    }
  }, [sessionData]);

  const { mutate: addSet, isPending: isAddingSet } = useAddSet(sessionId);

  const { isActive, remaining, startTimer, stopTimer } = useRestTimer();

  const handleAddSet = (exercise: ExerciseInDay) => {
    const input = inputs[exercise.exerciseId];

    if (!input || !input.reps) {
      Alert.alert("Ошибка", "Введите количество повторений");
      return;
    }

    const payload = {
      exerciseId: exercise.exerciseId,
      setNumber: input.setNumber,
      weight: input.weight ? parseFloat(input.weight) : null,
      reps: parseInt(input.reps, 10),
      restTimeSeconds: 60,
    };

    addSet(payload, {
      onSuccess: () => {
        setInputs((prev) => ({
          ...prev,
          [exercise.exerciseId]: {
            ...prev[exercise.exerciseId],
            setNumber: prev[exercise.exerciseId].setNumber + 1,
          },
        }));

        startTimer(60);
      },
      onError: (error) => {
        Alert.alert("Ошибка", "Не удалось сохранить подход: " + error.message);
      },
    });
  };

  if (!sessionData) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.errorText}>
          Сессия не найдена. Вернитесь на главную.
        </Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.iconBtn}>
          <Feather name="x" size={24} color={theme.colors.textSecondary} />
        </TouchableOpacity>
        <Text style={styles.title}>Тренировка</Text>
        <View style={{ width: 32 }} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {sessionData.exercises.map((ex) => {
          const input = inputs[ex.exerciseId] || {
            weight: "",
            reps: "",
            setNumber: 1,
          };
          return (
            <WorkoutExerciseCard
              key={ex.exerciseId}
              exercise={ex}
              weight={input.weight}
              reps={input.reps}
              setNumber={input.setNumber}
              isPending={isAddingSet}
              onChangeWeight={(val) =>
                setInputs({
                  ...inputs,
                  [ex.exerciseId]: { ...input, weight: val },
                })
              }
              onChangeReps={(val) =>
                setInputs({
                  ...inputs,
                  [ex.exerciseId]: { ...input, reps: val },
                })
              }
              onCompleteSet={() => handleAddSet(ex)}
            />
          );
        })}

        <TouchableOpacity
          style={[styles.finishBtn, isFinishing && { opacity: 0.5 }]}
          onPress={() => {
            Alert.alert("Завершить тренировку?", "Вы уверены?", [
              { text: "Отмена", style: "cancel" },
              {
                text: "Да",
                onPress: () =>
                  finishSession(undefined, {
                    onSuccess: () => {
                      router.replace("/(tabs)/home");
                    },
                    onError: (err) => {
                      Alert.alert(
                        "Ошибка",
                        "Не удалось завершить тренировку: " + err.message,
                      );
                    },
                  }),
              },
            ]);
          }}
          disabled={isFinishing}
        >
          <Text style={styles.finishBtnText}>
            {isFinishing ? "Завершение..." : "Завершить тренировку"}
          </Text>
        </TouchableOpacity>
      </ScrollView>

      <RestTimerOverlay
        isVisible={isActive}
        remaining={remaining}
        onSkip={stopTimer}
      />
    </SafeAreaView>
  );
}

const getStyles = (theme: Theme) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: theme.colors.background },
    scrollContent: { paddingBottom: theme.spacing.xxl },
    header: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      paddingHorizontal: theme.spacing.lg,
      paddingVertical: theme.spacing.md,
    },
    title: {
      ...theme.typography.h2,
      color: theme.colors.textPrimary,
      fontWeight: "600",
    },
    iconBtn: {
      width: 32,
      height: 32,
      borderRadius: theme.borderRadius.round,
      backgroundColor: theme.colors.inputBackground,
      alignItems: "center",
      justifyContent: "center",
    },
    finishBtn: {
      marginHorizontal: theme.spacing.lg,
      marginTop: theme.spacing.xl,
      backgroundColor: theme.colors.buttonBackground,
      borderRadius: theme.borderRadius.button,
      padding: theme.spacing.md,
      alignItems: "center",
    },
    finishBtnText: {
      ...theme.typography.body,
      color: theme.colors.textPrimary,
      fontWeight: "600",
    },
    errorText: {
      ...theme.typography.body,
      color: theme.colors.error,
      textAlign: "center",
      marginTop: theme.spacing.xxl,
    },
  });

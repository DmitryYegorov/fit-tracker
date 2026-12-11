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
import { useTheme } from "@/themes/theme-context";
import { Theme } from "@/themes/theme";
import { SafeAreaView } from "react-native-safe-area-context";
import Feather from "@expo/vector-icons/Feather";
import { WorkoutExerciseCard } from "@/app/features/workout/components/workout-exercise-card";
import {
  useAddSet,
  useFinishSession,
  useSessionDetails,
  useDeleteSession,
} from "@/hooks/useWorkout";
import { useRestTimer } from "@/hooks/useRestTimer";
import { RestTimerOverlay } from "@/app/features/workout/components/rest-timer-overlay";
import { ExerciseInDay } from "@/api/workout";

type ExerciseInputs = Record<
  string,
  { weight: string; reps: string; setNumber: number; notes: string }
>;

export default function ActiveWorkoutScreen() {
  const { sessionId } = useLocalSearchParams<{ sessionId: string }>();
  const { theme } = useTheme();
  const styles = getStyles(theme);

  const { mutate: finishSession, isPending: isFinishing } =
    useFinishSession(sessionId);
  const { mutate: addSet, isPending: isAddingSet } = useAddSet(sessionId);
  const { mutate: deleteSession, isPending: isDeleting } =
    useDeleteSession(sessionId);
  const { isActive, remaining, startTimer, stopTimer } = useRestTimer();
  const { data: sessionData, isLoading } = useSessionDetails(sessionId);

  const [inputs, setInputs] = useState<ExerciseInputs>({});
  const [activeExerciseId, setActiveExerciseId] = useState<string | null>(null);

  useEffect(() => {
    if (sessionData) {
      setInputs((prev) => {
        const initial: ExerciseInputs = {};
        sessionData.exercises.forEach((ex) => {
          const existing = prev[ex.exerciseId];
          const completedCount = ex.completedSets?.length ?? 0;

          initial[ex.exerciseId] = {
            weight: existing?.weight ?? "",
            reps: existing?.reps ?? "",
            setNumber: existing?.setNumber ?? completedCount + 1,
            notes: existing?.notes ?? "",
          };
        });
        return initial;
      });
    }
  }, [sessionData]);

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
      notes: input.notes,
    };

    const maxSets = exercise.setsMax;

    addSet(payload, {
      onSuccess: () => {
        const isLastSet = maxSets !== null && input.setNumber >= maxSets;

        setInputs((prev) => ({
          ...prev,
          [exercise.exerciseId]: {
            ...prev[exercise.exerciseId],
            setNumber: isLastSet
              ? prev[exercise.exerciseId].setNumber
              : prev[exercise.exerciseId].setNumber + 1,
            notes: "",
          },
        }));

        if (isLastSet) {
          setActiveExerciseId(null);
        } else {
          startTimer(60);
        }
      },
      onError: (error) => {
        Alert.alert("Ошибка", "Не удалось сохранить подход: " + error.message);
      },
    });
  };

  const handleCancel = () => {
    Alert.alert("Отменить тренировку?", "Все введенные данные будут удалены.", [
      { text: "Нет", style: "cancel" },
      {
        text: "Да, отменить",
        style: "destructive",
        onPress: () =>
          deleteSession(undefined, {
            onSuccess: () => router.replace("/(tabs)/home"),
            onError: (err) =>
              Alert.alert(
                "Ошибка",
                "Не удалось отменить тренировку: " + err.message,
              ),
          }),
      },
    ]);
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.errorText}>Загрузка тренировки...</Text>
      </SafeAreaView>
    );
  }

  if (!sessionData) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.errorText}>
          Сессия не найдена. Вернитесь на главную.
        </Text>
      </SafeAreaView>
    );
  }

  const hasAnySets = Object.values(inputs).some((input) => input.setNumber > 1);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={handleCancel}
          style={styles.iconBtn}
          disabled={isDeleting}
        >
          <Feather
            name="x"
            size={theme.iconSize.lg}
            color={theme.colors.textSecondary}
          />
        </TouchableOpacity>
        <Text style={styles.title}>Тренировка</Text>
        <View style={{ width: theme.spacing.xxxl }} />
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
            notes: "",
          };
          return (
            <WorkoutExerciseCard
              key={ex.exerciseId}
              exercise={ex}
              weight={input.weight}
              reps={input.reps}
              setNumber={input.setNumber}
              notes={input.notes}
              isExpanded={activeExerciseId === ex.exerciseId}
              onExpand={() =>
                setActiveExerciseId(
                  activeExerciseId === ex.exerciseId ? null : ex.exerciseId,
                )
              }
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
              onChangeNotes={(val) =>
                setInputs({
                  ...inputs,
                  [ex.exerciseId]: { ...input, notes: val },
                })
              }
              onCompleteSet={() => handleAddSet(ex)}
            />
          );
        })}

        <TouchableOpacity
          style={[
            styles.finishBtn,
            (!hasAnySets || isFinishing) && { opacity: 0.5 },
          ]}
          onPress={() => {
            if (!hasAnySets) {
              Alert.alert(
                "Ошибка",
                "Вы не выполнили ни одного подхода. Завершать нечего.",
              );
              return;
            }
            Alert.alert("Завершить тренировку?", "Вы уверены?", [
              { text: "Отмена", style: "cancel" },
              {
                text: "Да",
                onPress: () =>
                  finishSession(undefined, {
                    onSuccess: () => router.replace("/(tabs)/home"),
                    onError: (err) =>
                      Alert.alert(
                        "Ошибка",
                        "Не удалось завершить тренировку: " + err.message,
                      ),
                  }),
              },
            ]);
          }}
          disabled={!hasAnySets || isFinishing}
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
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    scrollContent: {
      paddingBottom: theme.spacing.xxl,
    },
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
      width: theme.spacing.xxxl,
      height: theme.spacing.xxxl,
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

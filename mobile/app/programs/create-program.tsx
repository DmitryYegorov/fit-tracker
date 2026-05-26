import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  FlatList,
} from "react-native";
import { router } from "expo-router";
import { useState } from "react";
import Feather from "@expo/vector-icons/Feather";
import { useTheme } from "@/themes/theme-context";
import { Theme } from "@/themes/theme";
import { SafeAreaView } from "react-native-safe-area-context";
import { useProgramStore } from "../store/programStore";
import { ExerciseRowItem } from "../features/programs/components/exercise-row-item";
import { create } from "zustand";
import { useCreateProgram } from "@/hooks/usePrograms";

export default function CreateProgramScreen() {
  const { theme } = useTheme();
  const styles = getStyles(theme);

  const {
    addDayToProgram,
    selectDay,
    removeExerciseFromDay,
    updateExerciseInDay,
    updateProgramEntityName,
    updateProgramEntityDescription,
    programEntity,
  } = useProgramStore();

  const handleAddExercise = (dayId: string) => {
    selectDay(dayId);
    router.push("/programs/exercises");
  };

  const { mutate: createProgram, isPending } = useCreateProgram();

  return (
    <SafeAreaView style={styles.container}>
      {/* Хедер */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.iconBtn} onPress={() => router.back()}>
          <Feather name="x" size={18} color={theme.colors.textSecondary} />
        </TouchableOpacity>
        <Text style={styles.title}>Новая программа</Text>
        <TouchableOpacity onPress={() => createProgram()} disabled={isPending}>
          <Text style={styles.saveBtn}>
            {isPending ? "Сохранение..." : "Сохранить"}
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Название */}
        <Text style={styles.fieldLabel}>Название</Text>
        <TextInput
          style={styles.input}
          placeholder="Например: PPL · Intermediate"
          placeholderTextColor={theme.colors.textSecondary}
          value={programEntity?.name}
          onChangeText={updateProgramEntityName}
        />

        {/* Заметки */}
        <Text style={styles.fieldLabel}>Заметки</Text>
        <TextInput
          style={[styles.input, styles.inputMultiline]}
          placeholder="Например: 1–4 нед: 3 подхода, 5–8 нед: 4 подхода"
          placeholderTextColor={theme.colors.textSecondary}
          value={programEntity?.description}
          onChangeText={updateProgramEntityDescription}
          multiline
          numberOfLines={3}
        />

        {/* Дни */}
        <Text style={styles.sectionLabel}>ДНИ ТРЕНИРОВОК</Text>

        {programEntity?.days.map((day) => (
          <View key={day.id} style={styles.dayCard}>
            <View style={styles.dayHeader}>
              <Text style={styles.dayTitle}>День {day.dayNumber}</Text>
              <View style={styles.dayActions}>
                <TouchableOpacity style={styles.iconBtn}>
                  <Feather
                    name="edit-2"
                    size={14}
                    color={theme.colors.accent}
                  />
                </TouchableOpacity>
                <TouchableOpacity style={styles.iconBtn}>
                  <Feather
                    name="x-circle"
                    size={14}
                    color={theme.colors.error}
                  />
                </TouchableOpacity>
              </View>
            </View>
            <FlatList
              data={day.exercises}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <ExerciseRowItem
                  key={item.id}
                  name={item.name}
                  tag={item.muscleGroup}
                  showForm
                  setsMin={item.setsMin}
                  setsMax={item.setsMax}
                  repsMin={item.repsMin}
                  repsMax={item.repsMax}
                  onChangeSetsMin={(val) =>
                    updateExerciseInDay(day.id, item.id, { setsMin: val })
                  }
                  onChangeSetsMax={(val) =>
                    updateExerciseInDay(day.id, item.id, { setsMax: val })
                  }
                  onChangeRepsMin={(val) =>
                    updateExerciseInDay(day.id, item.id, { repsMin: val })
                  }
                  onChangeRepsMax={(val) =>
                    updateExerciseInDay(day.id, item.id, { repsMax: val })
                  }
                  ActionComponent={() => (
                    <Feather
                      name="x-circle"
                      size={18}
                      color={theme.colors.textSecondary}
                      onPress={() => removeExerciseFromDay(day.id, item.id)}
                    />
                  )}
                />
              )}
              scrollEnabled={false}
            />
            <TouchableOpacity
              style={styles.addExerciseRow}
              onPress={() => handleAddExercise(day.id)}
            >
              <Feather
                name="plus"
                size={14}
                color={theme.colors.textSecondary}
              />
              <Text style={styles.addExerciseText}>Добавить упражнение</Text>
            </TouchableOpacity>
          </View>
        ))}

        {/* Добавить день */}
        <TouchableOpacity
          style={styles.addDayBtn}
          onPress={() => addDayToProgram()}
        >
          <Feather name="plus" size={16} color={theme.colors.textSecondary} />
          <Text style={styles.addDayText}>Добавить день</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const getStyles = (theme: Theme) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    header: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      paddingHorizontal: theme.spacing.lg,
      paddingTop: theme.spacing.md,
      paddingBottom: theme.spacing.sm,
    },
    title: {
      fontSize: theme.fontSize.h2,
      fontWeight: "500",
      color: theme.colors.textPrimary,
    },
    saveBtn: {
      fontSize: theme.fontSize.body,
      color: theme.colors.accent,
      fontWeight: "500",
    },
    iconBtn: {
      width: 32,
      height: 32,
      borderRadius: theme.borderRadius.button,
      backgroundColor: theme.colors.inputBackground,
      alignItems: "center",
      justifyContent: "center",
    },
    fieldLabel: {
      fontSize: theme.fontSize.body,
      color: theme.colors.textSecondary,
      paddingHorizontal: theme.spacing.lg,
      marginBottom: theme.spacing.xs,
      marginTop: theme.spacing.md,
    },
    input: {
      marginHorizontal: theme.spacing.lg,
      backgroundColor: theme.colors.inputBackground,
      borderRadius: theme.borderRadius.input,
      padding: theme.spacing.sm,
      fontSize: theme.fontSize.input,
      color: theme.colors.textPrimary,
    },
    inputMultiline: {
      height: 80,
      textAlignVertical: "top",
    },
    sectionLabel: {
      fontSize: 11,
      color: theme.colors.textSecondary,
      paddingHorizontal: theme.spacing.lg,
      marginTop: theme.spacing.lg,
      marginBottom: theme.spacing.xs,
      letterSpacing: 0.5,
    },
    dayCard: {
      marginHorizontal: theme.spacing.lg,
      marginBottom: theme.spacing.xs,
      backgroundColor: theme.colors.inputBackground,
      borderRadius: theme.borderRadius.input,
      overflow: "hidden",
    },
    dayHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      padding: theme.spacing.sm,
      backgroundColor: theme.colors.borderDashed,
    },
    dayTitle: {
      fontSize: theme.fontSize.h2,
      fontWeight: "500",
      color: theme.colors.textPrimary,
    },
    dayActions: {
      flexDirection: "row",
      gap: theme.spacing.xs,
    },
    addExerciseRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: theme.spacing.xs,
      padding: theme.spacing.sm,
    },
    addExerciseText: {
      fontSize: theme.fontSize.body,
      color: theme.colors.textSecondary,
    },
    addDayBtn: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: theme.spacing.xs,
      marginHorizontal: theme.spacing.lg,
      marginTop: theme.spacing.xs,
      marginBottom: theme.spacing.lg,
      borderWidth: 1,
      borderStyle: "dashed",
      borderColor: theme.colors.borderDashed,
      borderRadius: theme.borderRadius.input,
      padding: theme.spacing.sm,
    },
    addDayText: {
      fontSize: theme.fontSize.body,
      color: theme.colors.textSecondary,
    },
  });

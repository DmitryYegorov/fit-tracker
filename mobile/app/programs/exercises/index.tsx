import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  StyleSheet,
} from "react-native";
import { router } from "expo-router";
import { useState } from "react";
import Feather from "@expo/vector-icons/Feather";
import { useTheme } from "@/themes/theme-context";
import { Theme } from "@/themes/theme";
import { useProgramStore } from "../../store/programStore";
import { SafeAreaView } from "react-native-safe-area-context";
import { useExercises } from "@/hooks/useExercises";
import { ExerciseRowItem } from "@/app/features/programs/components/exercise-row-item";

const MUSCLE_GROUPS = [
  "Все",
  "Грудь",
  "Спина",
  "Ноги",
  "Плечи",
  "Бицепс",
  "Трицепс",
];

export default function ExercisesScreen() {
  const { theme } = useTheme();
  const styles = getStyles(theme);

  const [search, setSearch] = useState("");
  const [activeGroup, setActiveGroup] = useState("Все");

  const { addExerciseToSelectedDay, selectedExerciseIds, selectedDayId } =
    useProgramStore();

  const isSelected = (id: string) =>
    selectedExerciseIds[selectedDayId!]?.includes(id);

  const { data: exercises = [] } = useExercises();

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.iconBtn} onPress={() => router.back()}>
          <Feather
            name="chevron-left"
            size={18}
            color={theme.colors.textSecondary}
          />
        </TouchableOpacity>
        <Text style={styles.title}>Упражнения</Text>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.doneBtn}>Готово</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.searchRow}>
        <Feather name="search" size={16} color={theme.colors.textSecondary} />
        <TextInput
          style={styles.searchInput}
          placeholder="Найти упражнение..."
          placeholderTextColor={theme.colors.textSecondary}
          value={search}
          onChangeText={setSearch}
        />
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipsRow}
      >
        {MUSCLE_GROUPS.map((group) => (
          <TouchableOpacity
            key={group}
            style={[styles.chip, activeGroup === group && styles.chipActive]}
            onPress={() => setActiveGroup(group)}
          >
            <Text
              style={[
                styles.chipText,
                activeGroup === group && styles.chipTextActive,
              ]}
            >
              {group}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <ScrollView showsVerticalScrollIndicator={false}>
        {exercises.map((exercise) => (
          <ExerciseRowItem
            key={exercise.id}
            name={exercise.name}
            tag={exercise.muscleGroup}
            ActionComponent={() => (
              <TouchableOpacity
                onPress={() => addExerciseToSelectedDay(exercise)}
              >
                <Feather
                  name={isSelected(exercise.id) ? "check" : "plus"}
                  size={16}
                  color={
                    isSelected(exercise.id)
                      ? theme.colors.success
                      : theme.colors.accent
                  }
                />
              </TouchableOpacity>
            )}
          />
        ))}

        <TouchableOpacity style={styles.createOwnBtn}>
          <Feather name="edit-2" size={14} color={theme.colors.textSecondary} />
          <Text style={styles.createOwnText}>Создать своё упражнение</Text>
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
      ...theme.typography.h2,
      fontWeight: "500",
      color: theme.colors.textPrimary,
    },
    doneBtn: {
      ...theme.typography.body,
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
    searchRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: theme.spacing.xs,
      marginHorizontal: theme.spacing.lg,
      marginBottom: theme.spacing.sm,
      backgroundColor: theme.colors.inputBackground,
      borderRadius: theme.borderRadius.input,
      paddingHorizontal: theme.spacing.sm,
    },
    searchInput: {
      flex: 1,
      ...theme.typography.body,
      color: theme.colors.textPrimary,
      paddingVertical: theme.spacing.sm,
    },
    chipsRow: {
      paddingHorizontal: theme.spacing.lg,
      gap: theme.spacing.xs,
      paddingBottom: theme.spacing.sm,
    },
    chip: {
      paddingHorizontal: theme.spacing.sm,
      paddingVertical: theme.spacing.xs,
      borderRadius: theme.borderRadius.round,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: theme.colors.borderDashed,
      alignSelf: "flex-start",
    },
    chipActive: {
      borderColor: theme.colors.buttonBackground,
      backgroundColor: theme.colors.badgeBackground,
    },
    chipText: {
      ...theme.typography.caption,
      color: theme.colors.textSecondary,
    },
    chipTextActive: {
      color: theme.colors.accent,
    },
    createOwnBtn: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: theme.spacing.xs,
      margin: theme.spacing.lg,
      borderWidth: 1,
      borderStyle: "dashed",
      borderColor: theme.colors.borderDashed,
      borderRadius: theme.borderRadius.input,
      padding: theme.spacing.sm,
    },
    createOwnText: {
      ...theme.typography.body,
      color: theme.colors.textSecondary,
    },
  });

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
import { useProgramStore, Exercise } from "../../store/programStore";
import { SafeAreaView } from "react-native-safe-area-context";

const MOCK_EXERCISES: Exercise[] = [
  { id: "1", name: "Жим лёжа", muscleGroup: "Грудь · Трицепс" },
  { id: "2", name: "Бабочка в тренажере", muscleGroup: "Грудь" },
  { id: "3", name: "Тяга верхнего блока", muscleGroup: "Спина · Бицепс" },
  { id: "4", name: "Тяга горизонтальная", muscleGroup: "Спина" },
  { id: "5", name: "Приседания", muscleGroup: "Ноги · Ягодичные" },
  { id: "6", name: "Разгибания голени", muscleGroup: "Ноги" },
  { id: "7", name: "Жим гантелей сидя", muscleGroup: "Плечи · Трицепс" },
  { id: "8", name: "Махи с гантелями", muscleGroup: "Плечи" },
  { id: "9", name: "Сгибание бицепса", muscleGroup: "Бицепс" },
  { id: "10", name: "Разгибание трицепса", muscleGroup: "Трицепс" },
];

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

  const { selectedExercises, addExercise, removeExercise } = useProgramStore();

  const isSelected = (id: string) => selectedExercises.some((e) => e.id === id);

  function toggleExercise(exercise: Exercise) {
    if (isSelected(exercise.id)) {
      removeExercise(exercise.id);
    } else {
      addExercise(exercise);
    }
  }

  const filtered = MOCK_EXERCISES.filter((e) => {
    const matchSearch = e.name.toLowerCase().includes(search.toLowerCase());
    const matchGroup =
      activeGroup === "Все" || e.muscleGroup.includes(activeGroup);
    return matchSearch && matchGroup;
  });

  return (
    <SafeAreaView style={styles.container}>
      {/* Хедер */}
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

      {/* Поиск */}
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

      {/* Фильтр по группе мышц */}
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

      {/* Список упражнений */}
      <ScrollView showsVerticalScrollIndicator={false}>
        {filtered.map((exercise) => (
          <TouchableOpacity
            key={exercise.id}
            style={styles.exerciseItem}
            onPress={() => toggleExercise(exercise)}
          >
            <View style={styles.exerciseInfo}>
              <Text style={styles.exerciseName}>{exercise.name}</Text>
              <Text style={styles.exerciseMuscle}>{exercise.muscleGroup}</Text>
            </View>
            <View
              style={[
                styles.addBtn,
                isSelected(exercise.id) && styles.addBtnSelected,
              ]}
            >
              <Feather
                name={isSelected(exercise.id) ? "check" : "plus"}
                size={14}
                color={
                  isSelected(exercise.id)
                    ? theme.colors.success
                    : theme.colors.accent
                }
              />
            </View>
          </TouchableOpacity>
        ))}

        {/* Создать своё */}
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
      fontSize: theme.fontSize.h2,
      fontWeight: "500",
      color: theme.colors.textPrimary,
    },
    doneBtn: {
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
      fontSize: theme.fontSize.body,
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
      paddingVertical: 4,
      borderRadius: 20,
      borderWidth: 0.5,
      borderColor: theme.colors.borderDashed,
    },
    chipActive: {
      borderColor: theme.colors.buttonBackground,
      backgroundColor: theme.colors.badgeBackground,
    },
    chipText: {
      fontSize: 12,
      color: theme.colors.textSecondary,
    },
    chipTextActive: {
      color: theme.colors.accent,
    },
    exerciseItem: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingVertical: theme.spacing.sm,
      paddingHorizontal: theme.spacing.lg,
      borderBottomWidth: 0.5,
      borderBottomColor: theme.colors.inputBackground,
    },
    exerciseInfo: {
      flex: 1,
    },
    exerciseName: {
      fontSize: theme.fontSize.body,
      color: theme.colors.textPrimary,
      marginBottom: 2,
    },
    exerciseMuscle: {
      fontSize: 12,
      color: theme.colors.textSecondary,
    },
    addBtn: {
      width: 28,
      height: 28,
      borderRadius: 8,
      backgroundColor: theme.colors.badgeBackground,
      alignItems: "center",
      justifyContent: "center",
    },
    addBtnSelected: {
      backgroundColor: theme.colors.successBackground,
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
      fontSize: theme.fontSize.body,
      color: theme.colors.textSecondary,
    },
  });

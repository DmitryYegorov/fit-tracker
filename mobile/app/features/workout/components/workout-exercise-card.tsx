import { Theme } from "@/themes/theme";
import { useTheme } from "@/themes/theme-context";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
} from "react-native";
import { ExerciseInDay } from "@/api/workout";
import Feather from "@expo/vector-icons/Feather";

type Props = {
  exercise: ExerciseInDay;
  weight: string;
  reps: string;
  setNumber: number;
  notes: string;
  onChangeWeight: (val: string) => void;
  onChangeReps: (val: string) => void;
  onChangeNotes: (val: string) => void;
  onCompleteSet: () => void;
  isPending: boolean;
};

export function WorkoutExerciseCard({
  exercise,
  weight,
  reps,
  setNumber,
  notes,
  onChangeWeight,
  onChangeReps,
  onChangeNotes,
  onCompleteSet,
  isPending,
}: Props) {
  const { theme } = useTheme();
  const styles = getStyles(theme);

  const hasPlan = exercise.setsMin > 0 || exercise.repsMin > 0;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.titleContainer}>
          <Text style={styles.name}>{exercise.name}</Text>
          <Text style={styles.meta}>{exercise.muscleGroup}</Text>
        </View>
        <Text style={styles.setNumberBadge}>Подход {setNumber}</Text>
      </View>

      {hasPlan && (
        <View style={styles.planInfo}>
          <Text style={styles.planText}>
            План: {exercise.setsMin}–{exercise.setsMax ?? exercise.setsMin} х{" "}
            {exercise.repsMin}–{exercise.repsMax ?? exercise.repsMin}
          </Text>
        </View>
      )}

      <View style={styles.inputRow}>
        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>Вес (кг)</Text>
          <TextInput
            style={styles.input}
            keyboardType="numeric"
            value={weight}
            onChangeText={onChangeWeight}
            placeholder="0"
            placeholderTextColor={theme.colors.textSecondary}
          />
        </View>
        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>Повторы</Text>
          <TextInput
            style={styles.input}
            keyboardType="numeric"
            value={reps}
            onChangeText={onChangeReps}
            placeholder="0"
            placeholderTextColor={theme.colors.textSecondary}
          />
        </View>
        <View style={styles.buttonGroup}>
          <Text style={styles.inputLabel}> </Text>
          <TouchableOpacity
            style={[styles.doneBtn, isPending && styles.doneBtnDisabled]}
            onPress={onCompleteSet}
            disabled={isPending}
          >
            <Feather
              name="check"
              size={theme.iconSize.md}
              color={theme.colors.textPrimary}
            />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.notesContainer}>
        <TextInput
          style={styles.notesInput}
          placeholder="Как прошло? (необязательно)"
          placeholderTextColor={theme.colors.textSecondary}
          value={notes}
          onChangeText={onChangeNotes}
          multiline
        />
        {exercise.lastNotes ? (
          <Text style={styles.lastNoteText}>
            В прошлый раз: {exercise.lastNotes}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

const getStyles = (theme: Theme) =>
  StyleSheet.create({
    container: {
      backgroundColor: theme.colors.inputBackground,
      borderRadius: theme.borderRadius.input,
      padding: theme.spacing.md,
      marginBottom: theme.spacing.sm,
      marginHorizontal: theme.spacing.lg,
    },
    header: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "flex-start",
      marginBottom: theme.spacing.sm,
    },
    titleContainer: {
      flex: 1,
      marginRight: theme.spacing.sm,
    },
    name: {
      ...theme.typography.h2,
      color: theme.colors.textPrimary,
      fontWeight: "500",
      marginBottom: theme.spacing.xxs,
    },
    meta: {
      ...theme.typography.caption,
      color: theme.colors.textSecondary,
    },
    setNumberBadge: {
      ...theme.typography.caption,
      color: theme.colors.accent,
      fontWeight: "600",
      backgroundColor: theme.colors.badgeBackground,
      paddingHorizontal: theme.spacing.sm,
      paddingVertical: theme.spacing.xxs,
      borderRadius: theme.borderRadius.sm,
      overflow: "hidden",
    },
    planInfo: {
      marginBottom: theme.spacing.md,
    },
    planText: {
      ...theme.typography.caption,
      color: theme.colors.textSecondary,
    },
    inputRow: {
      flexDirection: "row",
      alignItems: "flex-end",
      gap: theme.spacing.sm,
      marginBottom: theme.spacing.sm,
    },
    inputGroup: {
      flex: 1,
    },
    inputLabel: {
      ...theme.typography.caption,
      color: theme.colors.textSecondary,
      marginBottom: theme.spacing.xxs,
    },
    input: {
      backgroundColor: theme.colors.background,
      borderRadius: theme.borderRadius.sm,
      paddingHorizontal: theme.spacing.sm,
      paddingVertical: theme.spacing.sm,
      ...theme.typography.input,
      color: theme.colors.textPrimary,
      textAlign: "center",
      height: theme.spacing.xxxl,
    },
    buttonGroup: {
      width: theme.spacing.xxxl,
    },
    doneBtn: {
      backgroundColor: theme.colors.buttonBackground,
      borderRadius: theme.borderRadius.sm,
      justifyContent: "center",
      alignItems: "center",
      height: theme.spacing.xxxl,
      width: theme.spacing.xxxl,
    },
    doneBtnDisabled: {
      opacity: 0.5,
    },
    notesContainer: {
      marginTop: theme.spacing.xs,
    },
    notesInput: {
      backgroundColor: theme.colors.background,
      borderRadius: theme.borderRadius.sm,
      paddingHorizontal: theme.spacing.sm,
      paddingVertical: theme.spacing.sm,
      ...theme.typography.caption,
      color: theme.colors.textPrimary,
      minHeight: 40,
    },
    lastNoteText: {
      ...theme.typography.caption,
      color: theme.colors.accent,
      marginTop: theme.spacing.xs,
      fontStyle: "italic",
    },
  });

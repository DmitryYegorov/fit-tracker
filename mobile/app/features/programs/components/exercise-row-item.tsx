import { Theme } from "@/themes/theme";
import { useTheme } from "@/themes/theme-context";
import Feather from "@expo/vector-icons/Feather";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
} from "react-native";
import { JSX } from "react/jsx-runtime";

type Props = {
  name: string;
  tag: string;
  selected?: boolean;
  ActionComponent?: () => JSX.Element;

  showForm?: boolean;
  setsMin?: number;
  setsMax?: number;
  repsMin?: number;
  repsMax?: number;
  onChangeSetsMin?: (val: number) => void;
  onChangeSetsMax?: (val: number | undefined) => void;
  onChangeRepsMin?: (val: number) => void;
  onChangeRepsMax?: (val: number | undefined) => void;
};

export function ExerciseRowItem({
  name,
  tag,
  selected,
  ActionComponent,
  showForm,
  setsMin,
  setsMax,
  repsMin,
  repsMax,
  onChangeSetsMin,
  onChangeSetsMax,
  onChangeRepsMin,
  onChangeRepsMax,
}: Props) {
  const { theme } = useTheme();
  const styles = getStyles(theme);

  return (
    <View style={styles.wrapper}>
      <TouchableOpacity style={styles.button}>
        <View style={styles.container}>
          <Text style={styles.nameLabel}>{name}</Text>
          <Text style={styles.tagLabel}>{tag}</Text>
        </View>
        {ActionComponent && (
          <View>
            <ActionComponent />
          </View>
        )}
      </TouchableOpacity>

      {showForm && (
        <View style={styles.form}>
          {/* Подходы */}
          <View style={styles.formGroup}>
            <Text style={styles.formLabel}>Подх</Text>
            <TextInput
              style={styles.formInput}
              keyboardType="numeric"
              placeholder="3"
              placeholderTextColor={theme.colors.textSecondary}
              value={setsMin?.toString() ?? ""}
              onChangeText={(v) => onChangeSetsMin?.(Number(v))}
            />
            <Text style={styles.formSep}>—</Text>
            <TextInput
              style={styles.formInput}
              keyboardType="numeric"
              placeholder="4"
              placeholderTextColor={theme.colors.textSecondary}
              value={setsMax?.toString() ?? ""}
              onChangeText={(v) => onChangeSetsMax?.(v ? Number(v) : undefined)}
            />
          </View>

          {/* Повторы */}
          <View style={styles.formGroup}>
            <Text style={styles.formLabel}>Повт</Text>
            <TextInput
              style={styles.formInput}
              keyboardType="numeric"
              placeholder="8"
              placeholderTextColor={theme.colors.textSecondary}
              value={repsMin?.toString() ?? ""}
              onChangeText={(v) => onChangeRepsMin?.(Number(v))}
            />
            <Text style={styles.formSep}>—</Text>
            <TextInput
              style={styles.formInput}
              keyboardType="numeric"
              placeholder="12"
              placeholderTextColor={theme.colors.textSecondary}
              value={repsMax?.toString() ?? ""}
              onChangeText={(v) => onChangeRepsMax?.(v ? Number(v) : undefined)}
            />
          </View>
        </View>
      )}
    </View>
  );
}

const getStyles = (theme: Theme) =>
  StyleSheet.create({
    button: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingVertical: theme.spacing.sm,
      paddingHorizontal: theme.spacing.lg,
      borderBottomWidth: 0.5,
      borderBottomColor: theme.colors.inputBackground,
    },
    container: {
      flex: 1,
    },
    nameLabel: {
      fontSize: theme.fontSize.body,
      color: theme.colors.textPrimary,
      marginBottom: 2,
    },
    tagLabel: {
      fontSize: 12,
      color: theme.colors.textSecondary,
    },
    wrapper: {
      backgroundColor: theme.colors.inputBackground,
      borderBottomWidth: 0.5,
      borderBottomColor: theme.colors.borderDashed,
    },
    form: {
      flexDirection: "row",
      gap: theme.spacing.md,
      paddingHorizontal: theme.spacing.lg,
      paddingBottom: theme.spacing.sm,
    },
    formGroup: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
    },
    formLabel: {
      fontSize: 11,
      color: theme.colors.textSecondary,
      width: 30,
    },
    formInput: {
      width: 36,
      backgroundColor: theme.colors.background,
      borderRadius: 6,
      padding: 4,
      fontSize: 13,
      color: theme.colors.textPrimary,
      textAlign: "center",
    },
    formSep: {
      fontSize: 12,
      color: theme.colors.textSecondary,
    },
  });

import { Theme } from "@/themes/theme";
import { useTheme } from "@/themes/theme-context";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { JSX } from "react/jsx-runtime";

type Props = {
  name: string;
  tag: string;
  ActionComponent?: () => JSX.Element;

  sets?: number;
  reps?: number;
  onPressSetsReps?: () => void;
};

export function ExerciseRowItem({
  name,
  tag,
  ActionComponent,
  sets = 4,
  reps = 12,
  onPressSetsReps,
}: Props) {
  const { theme } = useTheme();
  const styles = getStyles(theme);

  return (
    <View style={styles.wrapper}>
      <View style={styles.contentRow}>
        <View style={styles.infoContainer}>
          <Text style={styles.nameLabel}>{name}</Text>
          <Text style={styles.tagLabel}>{tag}</Text>
        </View>

        <TouchableOpacity
          onPress={onPressSetsReps}
          style={styles.setsRepsButton}
          activeOpacity={0.6}
        >
          <Text style={styles.setsRepsText}>
            {sets} по {reps}
          </Text>
        </TouchableOpacity>

        {ActionComponent && (
          <View style={styles.actionContainer}>
            <ActionComponent />
          </View>
        )}
      </View>
    </View>
  );
}

const getStyles = (theme: Theme) =>
  StyleSheet.create({
    wrapper: {
      backgroundColor: theme.colors.inputBackground,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: theme.colors.borderDashed,
    },
    contentRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingVertical: theme.spacing.sm,
      paddingHorizontal: theme.spacing.lg,
    },
    infoContainer: {
      flex: 1,
      paddingRight: theme.spacing.sm,
    },
    nameLabel: {
      ...theme.typography.body,
      color: theme.colors.textPrimary,
      marginBottom: theme.spacing.xxs,
    },
    tagLabel: {
      ...theme.typography.caption,
      color: theme.colors.textSecondary,
    },
    setsRepsButton: {
      paddingVertical: theme.spacing.xs,
      paddingHorizontal: theme.spacing.xs,
    },
    setsRepsText: {
      ...theme.typography.body,
      color: theme.colors.textSecondary,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: theme.colors.textSecondary,
      borderStyle: "dashed",
      paddingBottom: theme.spacing.xxs,
    },
    actionContainer: {
      marginLeft: theme.spacing.md,
    },
  });

import { View, Text, TouchableOpacity, StyleSheet, Modal } from "react-native";
import { useTheme } from "@/themes/theme-context";
import { Theme } from "@/themes/theme";

type Props = {
  isVisible: boolean;
  remaining: number;
  onSkip: () => void;
};

export function RestTimerOverlay({ isVisible, remaining, onSkip }: Props) {
  const { theme } = useTheme();
  const styles = getStyles(theme);

  const minutes = Math.floor(remaining / 60);
  const seconds = remaining % 60;
  const timeString = `${minutes}:${seconds.toString().padStart(2, "0")}`;

  return (
    <Modal visible={isVisible} transparent animationType="slide">
      <View style={styles.overlay}>
        <View style={styles.container}>
          <Text style={styles.title}>Отдых</Text>
          <Text style={styles.time}>{timeString}</Text>

          <TouchableOpacity style={styles.skipBtn} onPress={onSkip}>
            <Text style={styles.skipText}>Пропустить</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const getStyles = (theme: Theme) =>
  StyleSheet.create({
    overlay: {
      flex: 1,
      justifyContent: "flex-end",
      backgroundColor: "rgba(0,0,0,0.6)",
    },
    container: {
      backgroundColor: theme.colors.inputBackground,
      borderTopLeftRadius: theme.borderRadius.input,
      borderTopRightRadius: theme.borderRadius.input,
      padding: theme.spacing.lg,
      alignItems: "center",
      paddingBottom: theme.spacing.xxl,
      borderTopWidth: 1,
      borderTopColor: theme.colors.border,
    },
    title: {
      ...theme.typography.body,
      color: theme.colors.textSecondary,
      marginBottom: theme.spacing.xs,
    },
    time: {
      fontSize: 64,
      lineHeight: 76,
      fontWeight: "700",
      color: theme.colors.textPrimary,
      marginBottom: theme.spacing.xl,
      fontVariant: ["tabular-nums"],
    },
    skipBtn: {
      paddingVertical: theme.spacing.sm,
      paddingHorizontal: theme.spacing.xl,
      borderRadius: theme.borderRadius.button,
      borderWidth: 1,
      borderColor: theme.colors.border,
    },
    skipText: {
      ...theme.typography.body,
      color: theme.colors.textPrimary,
      fontWeight: "500",
    },
  });

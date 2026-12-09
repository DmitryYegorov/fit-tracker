import { useTheme } from "@/themes/theme-context";
import { type Theme } from "@/themes/theme";
import { TouchableOpacity, View, StyleSheet, Text } from "react-native";
import { Badge } from "@/shared/components/badge";

type Props = {
  statusLabel: string;
  status: "active" | "archived";
  title: string;
  meta: string;
  lastWeek?: string;
};

export function ProgramItemCard({
  statusLabel,
  title,
  meta,
  lastWeek,
  status,
}: Props) {
  const { theme } = useTheme();
  const styles = getStyles(theme);

  return (
    <TouchableOpacity
      style={[
        styles.container,
        status === "archived" && styles.programCardArchive,
      ]}
    >
      <View style={styles.header}>
        <Text
          style={[
            styles.programName,
            status === "archived" && styles.programNameArchive,
          ]}
        >
          {title}
        </Text>
        <Badge
          text={statusLabel}
          style={status === "active" ? "active" : "archived"}
        />
      </View>
      <Text style={styles.programMeta}>{meta}</Text>
      {lastWeek && <Text style={styles.programWeek}>{lastWeek}</Text>}
    </TouchableOpacity>
  );
}

const getStyles = (theme: Theme) =>
  StyleSheet.create({
    container: {
      marginHorizontal: theme.spacing.lg,
      marginBottom: theme.spacing.xs,
      backgroundColor: theme.colors.inputBackground,
      borderRadius: theme.borderRadius.input,
      padding: theme.spacing.sm,
      borderLeftWidth: 3,
      borderLeftColor: theme.colors.buttonBackground,
    },
    header: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "flex-start",
      marginBottom: theme.spacing.xs,
    },
    programName: {
      ...theme.typography.h2,
      fontWeight: "500",
      color: theme.colors.textPrimary,
      flex: 1,
      marginRight: theme.spacing.sm,
    },
    programMeta: {
      ...theme.typography.caption,
      color: theme.colors.textSecondary,
      marginBottom: theme.spacing.xs,
    },
    programWeek: {
      ...theme.typography.caption,
      color: theme.colors.textSecondary,
    },
    programCardArchive: {
      borderLeftColor: theme.colors.border,
      opacity: 0.55,
    },
    programNameArchive: {
      color: theme.colors.textSecondary,
    },
  });

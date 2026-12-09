import { Theme } from "@/themes/theme";
import { useTheme } from "@/themes/theme-context";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { useStartSession } from "@/hooks/useWorkout";
import { router } from "expo-router";

export default function HomeScreen() {
  const { theme } = useTheme();
  const styles = getStyles(theme);

  const { data: user } = useCurrentUser();

  const startSession = useStartSession();

  const handleStartWorkout = () => {
    startSession.mutate(undefined, {
      onSuccess: (data) => {
        router.push(`/workout/${data.sessionId}`); // TODO
      },
      onError: (error) => {
        console.error("Не удалось начать тренировку:", error);
        router.push("/(tabs)/programs");
      },
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Доброе утро 👋</Text>
            <Text style={styles.name}>{user?.name}</Text>
          </View>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>АЛ</Text>
          </View>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statVal}>12</Text>
            <Text style={styles.statLbl}>тренировок</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statVal}>3</Text>
            <Text style={styles.statLbl}>серия, дней</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statVal}>8.4т</Text>
            <Text style={styles.statLbl}>кг, объём</Text>
          </View>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Программа</Text>
          <Text style={styles.sectionLink}>Все →</Text>
        </View>
        <View style={styles.programCard}>
          <View style={styles.programTag}>
            <Text style={styles.programTagText}>Сила · 4 дня</Text>
          </View>
          <Text style={styles.programName}>PPL · Intermediate</Text>
          <Text style={styles.programMeta}>День 3 из 4 · Ноги</Text>
          <View style={styles.progressBg}>
            <View style={styles.progressFill} />
          </View>
        </View>

        <TouchableOpacity
          style={styles.startBtn}
          onPress={() => handleStartWorkout()}
        >
          <Text style={styles.startBtnText}>Начать тренировку</Text>
        </TouchableOpacity>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Последние</Text>
          <Text style={styles.sectionLink}>Все →</Text>
        </View>
        <View style={styles.lastList}>
          <View style={styles.lastItem}>
            <Text style={styles.lastExName}>Жим лёжа</Text>
            <Text style={styles.lastExResult}>100 кг × 5</Text>
          </View>
          <View style={[styles.lastItem, { borderBottomWidth: 0 }]}>
            <Text style={styles.lastExName}>Приседания</Text>
            <Text style={styles.lastExResult}>120 кг × 4</Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const getStyles = (t: Theme) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: t.colors.background,
    },
    header: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      paddingHorizontal: t.spacing.lg,
      paddingBottom: t.spacing.sm,
    },
    greeting: {
      ...t.typography.body,
      color: t.colors.textSecondary,
    },
    name: {
      ...t.typography.h1,
      fontWeight: "600",
      color: t.colors.textPrimary,
    },
    avatar: {
      width: 40,
      height: 40,
      borderRadius: t.borderRadius.round,
      backgroundColor: t.colors.buttonBackground,
      alignItems: "center",
      justifyContent: "center",
    },
    avatarText: {
      color: "#e9d5ff",
      fontWeight: "500",
      ...t.typography.body,
    },
    statsRow: {
      flexDirection: "row",
      gap: t.spacing.sm,
      paddingHorizontal: t.spacing.lg,
      paddingBottom: t.spacing.sm,
    },
    statCard: {
      flex: 1,
      backgroundColor: t.colors.inputBackground,
      borderRadius: t.borderRadius.input,
      padding: t.spacing.sm,
    },
    statVal: {
      ...t.typography.h2,
      fontWeight: "500",
      color: t.colors.textPrimary,
    },
    statLbl: {
      ...t.typography.caption,
      color: t.colors.textSecondary,
      marginTop: t.spacing.xxs,
    },
    sectionHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      paddingHorizontal: t.spacing.lg,
      paddingVertical: t.spacing.xs,
    },
    sectionTitle: {
      ...t.typography.h2,
      fontWeight: "500",
      color: t.colors.textPrimary,
    },
    sectionLink: {
      ...t.typography.body,
      color: t.colors.accent,
    },
    programCard: {
      marginHorizontal: t.spacing.lg,
      backgroundColor: t.colors.inputBackground,
      borderRadius: t.borderRadius.input,
      padding: t.spacing.sm,
      borderLeftWidth: 3,
      borderLeftColor: t.colors.buttonBackground,
    },
    programTag: {
      backgroundColor: "#2e1a5e",
      borderRadius: t.borderRadius.sm,
      paddingHorizontal: t.spacing.sm,
      paddingVertical: t.spacing.xxs,
      alignSelf: "flex-start",
      marginBottom: t.spacing.xs,
    },
    programTagText: {
      ...t.typography.caption,
      color: t.colors.accent,
    },
    programName: {
      ...t.typography.h2,
      fontWeight: "500",
      color: t.colors.textPrimary,
      marginBottom: t.spacing.xxs,
    },
    programMeta: {
      ...t.typography.caption,
      color: t.colors.textSecondary,
    },
    progressBg: {
      height: 3,
      backgroundColor: "#2a2a2a",
      borderRadius: 2,
      marginTop: t.spacing.xs,
    },
    progressFill: {
      height: 3,
      backgroundColor: t.colors.buttonBackground,
      borderRadius: 2,
      width: "60%",
    },
    startBtn: {
      marginHorizontal: t.spacing.lg,
      marginVertical: t.spacing.sm,
      backgroundColor: t.colors.buttonBackground,
      borderRadius: t.borderRadius.button,
      padding: t.spacing.sm,
      alignItems: "center",
    },
    startBtnText: {
      ...t.typography.body,
      color: t.colors.textPrimary,
      fontWeight: "500",
    },
    lastList: {
      marginHorizontal: t.spacing.lg,
      backgroundColor: t.colors.inputBackground,
      borderRadius: t.borderRadius.input,
      paddingHorizontal: t.spacing.sm,
    },
    lastItem: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      paddingVertical: t.spacing.sm,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: t.colors.borderDashed,
    },
    lastExName: {
      ...t.typography.body,
      color: t.colors.textPrimary,
    },
    lastExResult: {
      ...t.typography.caption,
      color: t.colors.accent,
    },
  });

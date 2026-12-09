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

export default function HomeScreen() {
  const { theme } = useTheme();
  const styles = getStyles(theme);

  const { data: user } = useCurrentUser();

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

        {/* Статы */}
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

        {/* Программа */}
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

        {/* Кнопка старта */}
        <TouchableOpacity style={styles.startBtn}>
          <Text style={styles.startBtnText}>Начать тренировку</Text>
        </TouchableOpacity>

        {/* Последние */}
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
      fontSize: t.fontSize.body,
      color: t.colors.textSecondary,
    },
    name: {
      fontSize: t.fontSize.h1,
      fontWeight: "600",
      color: t.colors.textPrimary,
    },
    avatar: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: t.colors.buttonBackground,
      alignItems: "center",
      justifyContent: "center",
    },
    avatarText: {
      color: "#e9d5ff",
      fontWeight: "500",
      fontSize: t.fontSize.body,
    },
    statsRow: {
      flexDirection: "row",
      gap: 8,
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
      fontSize: 20,
      fontWeight: "500",
      color: t.colors.textPrimary,
    },
    statLbl: {
      fontSize: 11,
      color: t.colors.textSecondary,
      marginTop: 2,
    },
    sectionHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      paddingHorizontal: t.spacing.lg,
      paddingVertical: t.spacing.xs,
    },
    sectionTitle: {
      fontSize: t.fontSize.h2,
      fontWeight: "500",
      color: t.colors.textPrimary,
    },
    sectionLink: {
      fontSize: t.fontSize.body,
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
      borderRadius: 4,
      paddingHorizontal: 8,
      paddingVertical: 2,
      alignSelf: "flex-start",
      marginBottom: 6,
    },
    programTagText: {
      fontSize: 11,
      color: t.colors.accent,
    },
    programName: {
      fontSize: t.fontSize.h2,
      fontWeight: "500",
      color: t.colors.textPrimary,
      marginBottom: 2,
    },
    programMeta: {
      fontSize: 12,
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
      color: t.colors.textPrimary,
      fontSize: t.fontSize.body,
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
      borderBottomWidth: 0.5,
      borderBottomColor: "#1c1c1c",
    },
    lastExName: {
      fontSize: t.fontSize.body,
      color: t.colors.textPrimary,
    },
    lastExResult: {
      fontSize: 13,
      color: t.colors.accent,
    },
  });

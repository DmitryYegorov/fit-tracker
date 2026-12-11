import { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTheme } from "@/themes/theme-context";
import { Theme } from "@/themes/theme";
import { useWorkoutHistory } from "@/hooks/useWorkout";
import { format, parseISO } from "date-fns";
import { ru } from "date-fns/locale";

export default function ProgressScreen() {
  const { theme } = useTheme();
  const styles = getStyles(theme);
  const [activeTab, setActiveTab] = useState<"history" | "records">("history");

  const { data: history = [], isLoading } = useWorkoutHistory();

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Прогресс</Text>
      </View>

      <View style={styles.tabsContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === "history" && styles.tabActive]}
          onPress={() => setActiveTab("history")}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === "history" && styles.tabTextActive,
            ]}
          >
            История
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === "records" && styles.tabActive]}
          onPress={() => setActiveTab("records")}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === "records" && styles.tabTextActive,
            ]}
          >
            Рекорды
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {isLoading ? (
          <ActivityIndicator
            size="large"
            color={theme.colors.accent}
            style={{ marginTop: 40 }}
          />
        ) : activeTab === "history" ? (
          history.length > 0 ? (
            history.map((item) => (
              <View key={item.sessionId} style={styles.historyCard}>
                <View style={styles.historyHeader}>
                  <Text style={styles.programName}>{item.programName}</Text>
                  <Text style={styles.dateText}>
                    {format(parseISO(item.finishedAt), "d MMM, HH:mm", {
                      locale: ru,
                    })}
                  </Text>
                </View>
                <View style={styles.historyStats}>
                  <Text style={styles.historyStatText}>
                    {item.exercisesCount} упр.
                  </Text>
                  <Text style={styles.historyStatText}>
                    {item.totalSets} подх.
                  </Text>
                  <Text style={styles.historyStatText}>
                    {(item.totalVolume / 1000).toFixed(1)} т
                  </Text>
                </View>
              </View>
            ))
          ) : (
            <Text style={styles.emptyText}>
              Пока нет завершенных тренировок
            </Text>
          )
        ) : (
          <Text style={styles.emptyText}>Личные рекорды скоро появятся</Text>
        )}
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
      paddingHorizontal: theme.spacing.lg,
      paddingTop: theme.spacing.md,
      paddingBottom: theme.spacing.sm,
    },
    title: {
      ...theme.typography.h1,
      fontWeight: "600",
      color: theme.colors.textPrimary,
    },
    tabsContainer: {
      flexDirection: "row",
      paddingHorizontal: theme.spacing.lg,
      marginBottom: theme.spacing.md,
      gap: theme.spacing.sm,
    },
    tab: {
      flex: 1,
      paddingVertical: theme.spacing.sm,
      alignItems: "center",
      borderRadius: theme.borderRadius.button,
      backgroundColor: theme.colors.inputBackground,
    },
    tabActive: {
      backgroundColor: theme.colors.buttonBackground,
    },
    tabText: {
      ...theme.typography.body,
      color: theme.colors.textSecondary,
      fontWeight: "500",
    },
    tabTextActive: {
      color: theme.colors.textPrimary,
    },
    scrollContent: {
      paddingBottom: theme.spacing.xxl,
    },
    historyCard: {
      backgroundColor: theme.colors.inputBackground,
      borderRadius: theme.borderRadius.input,
      padding: theme.spacing.md,
      marginHorizontal: theme.spacing.lg,
      marginBottom: theme.spacing.sm,
    },
    historyHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "flex-start",
      marginBottom: theme.spacing.sm,
    },
    programName: {
      ...theme.typography.h2,
      color: theme.colors.textPrimary,
      fontWeight: "500",
      flex: 1,
      marginRight: theme.spacing.sm,
    },
    dateText: {
      ...theme.typography.caption,
      color: theme.colors.textSecondary,
    },
    historyStats: {
      flexDirection: "row",
      gap: theme.spacing.md,
    },
    historyStatText: {
      ...theme.typography.caption,
      color: theme.colors.accent,
      fontWeight: "500",
    },
    emptyText: {
      ...theme.typography.body,
      color: theme.colors.textSecondary,
      textAlign: "center",
      marginTop: theme.spacing.xxl,
    },
  });

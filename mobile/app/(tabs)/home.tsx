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
import {
  useStartSession,
  useUserPrograms,
  useActiveSession,
  useRecentSets,
  useUserStats,
} from "@/hooks/useWorkout";
import { router } from "expo-router";
import { format } from "date-fns";
import { ru } from "date-fns/locale";

export default function HomeScreen() {
  const { theme } = useTheme();
  const styles = getStyles(theme);

  const { data: user } = useCurrentUser();
  const { data: programs = [] } = useUserPrograms();
  const { data: activeSession } = useActiveSession();
  const { data: recentSets = [] } = useRecentSets();
  const { data: stats } = useUserStats();

  const startSession = useStartSession();

  const activeProgram = programs.find((p) => p.isActive);
  const isWorkoutInProgress = !!activeSession;

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 12) return "Доброе утро";
    if (hour >= 12 && hour < 18) return "Добрый день";
    if (hour >= 18 && hour < 23) return "Добрый вечер";
    return "Доброй ночи";
  };

  const today = format(new Date(), "d MMMM, EEEE", { locale: ru });

  const handleStartWorkout = () => {
    if (isWorkoutInProgress) {
      router.push(`/workout/${activeSession.id}`);
      return;
    }

    if (!activeProgram) {
      router.push("/(tabs)/programs");
      return;
    }

    startSession.mutate(undefined, {
      onSuccess: (data) => {
        router.push(`/workout/${data.sessionId}`);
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
            <Text style={styles.greeting}>{getGreeting()} 👋</Text>
            <Text style={styles.name}>{user?.name}</Text>
          </View>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>АЛ</Text>
          </View>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statVal}>{stats?.totalWorkouts ?? 0}</Text>
            <Text style={styles.statLbl}>тренировок</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statVal}>{stats?.streakDays ?? 0}</Text>
            <Text style={styles.statLbl}>серия, дней</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statVal}>
              {stats ? `${(stats.totalVolume / 1000).toFixed(1)}т` : "0т"}
            </Text>
            <Text style={styles.statLbl}>кг, объём</Text>
          </View>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Программа</Text>
          <Text style={styles.sectionLink}>Все →</Text>
        </View>

        <View style={styles.programCard}>
          {activeProgram ? (
            <>
              <View style={styles.programTag}>
                <Text style={styles.programTagText}>
                  Спринт {activeProgram.currentSprint} из{" "}
                  {activeProgram.totalSprints}
                </Text>
              </View>
              <Text style={styles.programName}>{activeProgram.name}</Text>
              <Text style={styles.programMeta}>
                День {activeProgram.currentDayNumber} из{" "}
                {activeProgram.totalDays}
              </Text>
              <View style={styles.progressBg}>
                <View
                  style={[
                    styles.progressFill,
                    {
                      width: `${(activeProgram.currentDayNumber / activeProgram.totalDays) * 100}%`,
                    },
                  ]}
                />
              </View>
            </>
          ) : (
            <>
              <Text style={styles.programName}>Нет активной программы</Text>
              <Text style={styles.programMeta}>
                Зайдите во вкладку «Программы» и выберите программу
              </Text>
            </>
          )}
        </View>

        <TouchableOpacity
          style={[
            styles.startBtn,
            !activeProgram && !isWorkoutInProgress && { opacity: 0.5 },
          ]}
          onPress={handleStartWorkout}
          disabled={startSession.isPending}
        >
          <Text style={styles.startBtnText}>
            {startSession.isPending
              ? "Загрузка..."
              : isWorkoutInProgress
                ? "Продолжить тренировку"
                : activeProgram
                  ? "Начать тренировку"
                  : "Выбрать программу"}
          </Text>
        </TouchableOpacity>

        <View style={styles.lastList}>
          {recentSets.length > 0 ? (
            recentSets.map((set, index) => (
              <View
                key={`${set.exerciseName}-${index}`}
                style={[
                  styles.lastItem,
                  index === recentSets.length - 1 && { borderBottomWidth: 0 },
                ]}
              >
                <Text style={styles.lastExName}>{set.exerciseName}</Text>
                <Text style={styles.lastExResult}>
                  {set.weight
                    ? `${set.setsCount} х ${set.reps} · ${set.weight} кг`
                    : `${set.setsCount} х ${set.reps}`}
                </Text>
              </View>
            ))
          ) : (
            <Text style={styles.lastExResult}>
              Пока нет завершенных тренировок
            </Text>
          )}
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

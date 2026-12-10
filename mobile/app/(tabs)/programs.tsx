import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import { useTheme } from "@/themes/theme-context";
import { Theme } from "@/themes/theme";
import Feather from "@expo/vector-icons/Feather";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { useProgramStore } from "../store/programStore";
import { ProgramItemCard } from "../features/programs/components/program-item-card";
import { useUserPrograms, useActivateProgram } from "@/hooks/useWorkout";

export default function ProgramsScreen() {
  const { theme } = useTheme();
  const styles = getStyles(theme);

  const { createDraftProgram } = useProgramStore();

  const { data: userPrograms = [], isLoading } = useUserPrograms();
  const { mutate: activateProgram, isPending: isActivating } =
    useActivateProgram();

  const handleCreateProgram = () => {
    createDraftProgram();
    router.push("/programs/create-program");
  };

  const handleActivate = (programId: string) => {
    activateProgram(programId);
  };

  if (isLoading) {
    return (
      <SafeAreaView
        style={[
          styles.container,
          { justifyContent: "center", alignItems: "center" },
        ]}
      >
        <ActivityIndicator size="large" color={theme.colors.accent} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>Программы</Text>
            <Text style={styles.subtitle}>
              {userPrograms.filter((p) => p.isActive).length} активная
            </Text>
          </View>
          <TouchableOpacity style={styles.addBtn} onPress={handleCreateProgram}>
            <Feather name="plus" size={18} color={theme.colors.accent} />
          </TouchableOpacity>
        </View>

        <Text style={styles.sectionLabel}>Мои программы</Text>

        {userPrograms.length > 0 ? (
          userPrograms.map((up) => (
            <View key={up.programId}>
              <ProgramItemCard
                status={up.isActive ? "active" : "archived"}
                statusLabel={up.isActive ? "Активна" : "В архиве"}
                title={up.name}
                meta={`Спринт ${up.currentSprint} из ${up.totalSprints} · День ${up.currentDayNumber} из ${up.totalDays}`}
              />
              {/* Кнопка активации, если программа не активна */}
              {!up.isActive && (
                <TouchableOpacity
                  style={styles.activateBtn}
                  onPress={() => handleActivate(up.programId)}
                  disabled={isActivating}
                >
                  <Text style={styles.activateBtnText}>
                    {isActivating ? "Активация..." : "Сделать активной"}
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          ))
        ) : (
          <Text style={styles.emptyText}>
            Создайте свою первую программу тренировок
          </Text>
        )}

        <TouchableOpacity style={styles.addCard} onPress={handleCreateProgram}>
          <Feather name="plus" size={16} color={theme.colors.textSecondary} />
          <Text style={styles.addCardText}>Новая программа</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const getStyles = (theme: Theme) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: theme.colors.background },
    header: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      paddingHorizontal: theme.spacing.lg,
      paddingTop: theme.spacing.md,
      paddingBottom: theme.spacing.sm,
    },
    title: {
      ...theme.typography.h1,
      fontWeight: "600",
      color: theme.colors.textPrimary,
    },
    subtitle: {
      ...theme.typography.body,
      color: theme.colors.textSecondary,
      marginTop: theme.spacing.xxs,
    },
    addBtn: {
      width: 36,
      height: 36,
      borderRadius: theme.borderRadius.input,
      backgroundColor: theme.colors.inputBackground,
      alignItems: "center",
      justifyContent: "center",
    },
    sectionLabel: {
      ...theme.typography.caption,
      color: theme.colors.textSecondary,
      paddingHorizontal: theme.spacing.lg,
      paddingBottom: theme.spacing.xs,
      letterSpacing: 0.5,
      textTransform: "uppercase",
    },
    emptyText: {
      ...theme.typography.body,
      color: theme.colors.textSecondary,
      paddingHorizontal: theme.spacing.lg,
      marginBottom: theme.spacing.md,
    },
    addCard: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: theme.spacing.sm,
      marginHorizontal: theme.spacing.lg,
      marginTop: theme.spacing.xs,
      borderWidth: 1,
      borderStyle: "dashed",
      borderColor: theme.colors.borderDashed,
      borderRadius: theme.borderRadius.input,
      padding: theme.spacing.sm,
    },
    addCardText: {
      ...theme.typography.body,
      color: theme.colors.textSecondary,
    },
    activateBtn: {
      marginHorizontal: theme.spacing.lg,
      marginTop: -theme.spacing.xs,
      marginBottom: theme.spacing.sm,
      backgroundColor: theme.colors.badgeBackground,
      padding: theme.spacing.sm,
      borderRadius: theme.borderRadius.input,
      alignItems: "center",
    },
    activateBtnText: {
      ...theme.typography.body,
      color: theme.colors.accent,
      fontWeight: "600",
    },
  });

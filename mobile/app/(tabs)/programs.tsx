import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import { useTheme } from "@/themes/theme-context";
import { Theme } from "@/themes/theme";
import Feather from "@expo/vector-icons/Feather";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { useProgramStore } from "../store/programStore";

export default function ProgramsScreen() {
  const { theme } = useTheme();
  const styles = getStyles(theme);

  const { createDraftProgram } = useProgramStore();

  const handleCreateProgram = () => {
    createDraftProgram();
    router.push("/programs/create-program");
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Хедер */}
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>Программы</Text>
            <Text style={styles.subtitle}>1 активная</Text>
          </View>
          <TouchableOpacity style={styles.addBtn}>
            <Feather name="plus" size={18} color={theme.colors.accent} />
          </TouchableOpacity>
        </View>

        {/* Активная */}
        <Text style={styles.sectionLabel}>АКТИВНАЯ</Text>
        <TouchableOpacity style={styles.programCard}>
          <View style={styles.cardTop}>
            <Text style={styles.programName}>PPL · Intermediate</Text>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>Идёт</Text>
            </View>
          </View>
          <Text style={styles.programMeta}>4 дня · повторяющийся цикл</Text>
          <Text style={styles.programWeek}>
            Неделя <Text style={styles.programWeekAccent}>7</Text> · подходов:{" "}
            <Text style={styles.programWeekAccent}>3–4</Text>
          </Text>
        </TouchableOpacity>

        {/* Архив */}
        <Text style={styles.sectionLabel}>АРХИВ</Text>
        <TouchableOpacity
          style={[styles.programCard, styles.programCardArchive]}
        >
          <View style={styles.cardTop}>
            <Text style={[styles.programName, styles.programNameArchive]}>
              Фулл боди · Начало
            </Text>
            <View style={[styles.badge, styles.badgeArchive]}>
              <Text style={[styles.badgeText, styles.badgeTextArchive]}>
                Завершена
              </Text>
            </View>
          </View>
          <Text style={styles.programMeta}>3 дня · 12 недель · апр 2025</Text>
        </TouchableOpacity>

        {/* Добавить */}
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
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    header: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      paddingHorizontal: theme.spacing.lg,
      paddingTop: theme.spacing.md,
      paddingBottom: theme.spacing.sm,
    },
    title: {
      fontSize: theme.fontSize.h1,
      fontWeight: "600",
      color: theme.colors.textPrimary,
    },
    subtitle: {
      fontSize: theme.fontSize.body,
      color: theme.colors.textSecondary,
      marginTop: 2,
    },
    addBtn: {
      width: 36,
      height: 36,
      borderRadius: 10,
      backgroundColor: theme.colors.inputBackground,
      alignItems: "center",
      justifyContent: "center",
    },
    sectionLabel: {
      fontSize: 11,
      color: theme.colors.textSecondary,
      paddingHorizontal: theme.spacing.lg,
      paddingBottom: theme.spacing.xs,
      letterSpacing: 0.5,
    },
    programCard: {
      marginHorizontal: theme.spacing.lg,
      marginBottom: theme.spacing.xs,
      backgroundColor: theme.colors.inputBackground,
      borderRadius: theme.borderRadius.input,
      padding: theme.spacing.sm,
      borderLeftWidth: 3,
      borderLeftColor: theme.colors.buttonBackground,
    },
    programCardArchive: {
      borderLeftColor: theme.colors.border,
      opacity: 0.55,
    },
    cardTop: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "flex-start",
      marginBottom: 4,
    },
    programName: {
      fontSize: theme.fontSize.h2,
      fontWeight: "500",
      color: theme.colors.textPrimary,
      flex: 1,
    },
    programNameArchive: {
      color: theme.colors.textSecondary,
    },
    programMeta: {
      fontSize: 12,
      color: theme.colors.textSecondary,
      marginBottom: 4,
    },
    programWeek: {
      fontSize: 12,
      color: theme.colors.textSecondary,
    },
    programWeekAccent: {
      color: theme.colors.accent,
    },
    badge: {
      backgroundColor: theme.colors.badgeBackground,
      borderRadius: 4,
      paddingHorizontal: 8,
      paddingVertical: 2,
      marginLeft: 8,
    },
    badgeText: {
      fontSize: 11,
      color: theme.colors.accent,
    },
    badgeArchive: {
      backgroundColor: theme.colors.inputBackground,
    },
    badgeTextArchive: {
      color: theme.colors.textSecondary,
    },
    addCard: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 6,
      marginHorizontal: theme.spacing.lg,
      marginTop: theme.spacing.xs,
      borderWidth: 1,
      borderStyle: "dashed",
      borderColor: theme.colors.borderDashed,
      borderRadius: theme.borderRadius.input,
      padding: theme.spacing.sm,
    },
    addCardText: {
      fontSize: theme.fontSize.body,
      color: theme.colors.textSecondary,
    },
  });

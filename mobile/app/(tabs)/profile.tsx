import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { router } from "expo-router";
import { useQueryClient } from "@tanstack/react-query";
import { useAuthStore } from "@/app/store/authStore";
import { useTheme } from "@/themes/theme-context";
import { Theme } from "@/themes/theme";

export default function ProfileScreen() {
  const { theme } = useTheme();
  const styles = getStyles(theme);

  const logout = useAuthStore((s) => s.logout);
  const queryClient = useQueryClient();

  async function handleLogout() {
    await logout();
    queryClient.clear();
    router.replace("/login");
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Profile Screen</Text>

      <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
        <Text style={styles.logoutText}>Выйти из аккаунта</Text>
      </TouchableOpacity>
    </View>
  );
}

const getStyles = (t: Theme) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: t.colors.background,
      padding: t.spacing.lg,
      justifyContent: "space-between",
    },
    title: {
      fontSize: t.fontSize.h1,
      fontWeight: "600",
      color: t.colors.textPrimary,
    },
    logoutBtn: {
      backgroundColor: t.colors.inputBackground,
      borderWidth: 1,
      borderColor: "#7f1d1d",
      borderRadius: t.borderRadius.button,
      padding: t.spacing.sm,
      alignItems: "center",
      marginBottom: t.spacing.lg,
    },
    logoutText: {
      color: "#f87171",
      fontSize: t.fontSize.body,
      fontWeight: "500",
    },
  });

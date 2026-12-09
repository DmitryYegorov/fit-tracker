import { Redirect, Tabs } from "expo-router";
import { StyleSheet } from "react-native";

import Feather from "@expo/vector-icons/Feather";
import { Theme } from "@/themes/theme";
import { useTheme } from "@/themes/theme-context";
import { useAuthStore } from "@/app/store/authStore";

export default function TabsLayout() {
  const token = useAuthStore((s) => s.token);
  const isHydrated = useAuthStore((s) => s.isHydrated);

  const { theme } = useTheme();
  const styles = getStyles(theme);

  if (!isHydrated) return null;
  if (!token) return <Redirect href="/login" />;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: styles.tabBar,
        tabBarLabelStyle: styles.tabBarLabel,
        tabBarActiveTintColor: theme.colors.accent,
        tabBarInactiveTintColor: theme.colors.textSecondary,
      }}
    >
      <Tabs.Screen
        name="home"
        options={{
          title: "Главная",
          tabBarIcon: ({ color, size }) => (
            <Feather name="home" size={size} color={color as string} />
          ),
        }}
      />
      <Tabs.Screen
        name="programs"
        options={{
          title: "Программы",
          tabBarIcon: ({ color, size }) => (
            <Feather name="list" size={size} color={color as string} />
          ),
        }}
      />
      <Tabs.Screen
        name="progress"
        options={{
          title: "Прогресс",
          tabBarIcon: ({ color, size }) => (
            <Feather name="bar-chart" size={size} color={color as string} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: "Профиль",
          tabBarIcon: ({ color, size }) => (
            <Feather name="user" size={size} color={color as string} />
          ),
        }}
      />
    </Tabs>
  );
}

const getStyles = (theme: Theme) =>
  StyleSheet.create({
    tabBar: {
      backgroundColor: theme.colors.background,
      borderTopColor: theme.colors.border,
      paddingBottom: theme.spacing.sm,
      paddingTop: theme.spacing.xs,
    },
    tabBarLabel: {
      ...theme.typography.caption,
    },
  });

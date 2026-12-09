import { darkTheme } from "@/themes/theme";
import { ThemeProvider } from "@/themes/theme-context";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { SplashScreen, Stack } from "expo-router";
import { useAuthStore } from "./store/authStore";
import { useEffect } from "react";

SplashScreen.preventAutoHideAsync();

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      refetchOnReconnect: false,
      retry: 1,
    },
  },
});

export default function RootLayout() {
  const loadToken = useAuthStore((state) => state.loadToken);
  const isHydrated = useAuthStore((state) => state.isHydrated);

  useEffect(() => {
    loadToken();
  }, [loadToken]);

  useEffect(() => {
    if (isHydrated) SplashScreen.hideAsync();
  }, [isHydrated]);

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: {
              backgroundColor: darkTheme.colors.background,
            },
          }}
        />
      </ThemeProvider>
    </QueryClientProvider>
  );
}

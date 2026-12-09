import { Redirect } from "expo-router";
import { useAuthStore } from "./store/authStore";

export default function Index() {
  const token = useAuthStore((state) => state.token);
  const isHydrated = useAuthStore((state) => state.isHydrated);

  if (!isHydrated) {
    return null;
  }

  if (token) {
    return <Redirect href="/(tabs)/home" />;
  }
  return <Redirect href="/login" />;
}

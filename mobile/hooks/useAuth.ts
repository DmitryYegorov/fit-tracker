import { useMutation } from "@tanstack/react-query";
import { router } from "expo-router";
import { RegisterInput, authApi } from "../api/auth";
import { useAuthStore } from "@/app/store/authStore";

export function useRegister() {
  return useMutation({
    mutationFn: (input: RegisterInput) => authApi.register(input),
    onSuccess: () => {
      router.replace("/login");
    },
    onError: (error) => {
      console.error("Registration failed", error);
    },
  });
}

export function useLogin() {
  const setToken = useAuthStore((state) => state.setToken);

  return useMutation({
    mutationFn: (input: { email: string; password: string }) =>
      authApi.login(input),
    onSuccess: async (data) => {
      await setToken(data.token);
      router.replace("/(tabs)/home");
    },
    onError: (error) => {
      console.error("Login failed", error);
    },
  });
}

import { create } from "zustand";
import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

const TOKEN_KEY = "auth_token";

const storage = {
  async get(): Promise<string | null> {
    if (Platform.OS === "web") {
      return typeof localStorage !== "undefined"
        ? localStorage.getItem(TOKEN_KEY)
        : null;
    }
    try {
      return await SecureStore.getItemAsync(TOKEN_KEY);
    } catch (e) {
      console.warn("SecureStore.getItemAsync failed", e);
      return null;
    }
  },
  async set(token: string): Promise<void> {
    if (Platform.OS === "web") {
      localStorage.setItem(TOKEN_KEY, token);
      return;
    }
    await SecureStore.setItemAsync(TOKEN_KEY, token);
  },
  async remove(): Promise<void> {
    if (Platform.OS === "web") {
      localStorage.removeItem(TOKEN_KEY);
      return;
    }
    await SecureStore.deleteItemAsync(TOKEN_KEY);
  },
};

type AuthStore = {
  token: string | null;
  isHydrated: boolean;
  setToken: (token: string | null) => Promise<void>;
  loadToken: () => Promise<void>;
  logout: () => Promise<void>;
};

export const useAuthStore = create<AuthStore>((set) => ({
  token: null,
  isHydrated: false,

  setToken: async (token) => {
    set({ token });
    try {
      if (token) await storage.set(token);
      else await storage.remove();
    } catch (e) {
      console.warn("Failed to persist token", e);
    }
  },

  loadToken: async () => {
    try {
      const token = await storage.get();
      set({ token, isHydrated: true });
    } catch (e) {
      console.warn("Failed to load token", e);
      set({ token: null, isHydrated: true });
    }
  },

  logout: async () => {
    try {
      await storage.remove();
    } catch (e) {
      console.warn("Failed to remove token", e);
    }
    set({ token: null });
  },
}));

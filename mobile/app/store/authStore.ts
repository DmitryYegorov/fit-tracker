import { create } from "zustand";
import * as SecureStore from "expo-secure-store";

const TOKEN_KAY = "auth_token";

type AuthStore = {
  token: string | null;
  setToken: (token: string | null) => void;
  loadToken: () => Promise<void>;
  logout: () => Promise<void>;
};

export const useAuthStore = create<AuthStore>((set) => ({
  token: null,
  setToken: (token) => {
    set({ token });
    if (token) {
      SecureStore.setItemAsync(TOKEN_KAY, token);
    } else {
      SecureStore.deleteItemAsync(TOKEN_KAY);
    }
  },
  loadToken: async () => {
    const token = await SecureStore.getItemAsync(TOKEN_KAY);
    set({ token });
  },
  logout: async () => {
    await SecureStore.deleteItemAsync(TOKEN_KAY);
    set({ token: null });
  },
}));

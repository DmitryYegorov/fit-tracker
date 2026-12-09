import { apiRequest } from "./client";

export type RegisterInput = {
  name: string;
  email: string;
  password: string;
};

export type LoginInput = {
  email: string;
  password: string;
};

export type RegisterResponse = {
  id: string;
  name: string;
  email: string;
};

export type LoginResponse = {
  token: string;
};

export type User = {
  id: string;
  name: string;
  email: string;
};

export const authApi = {
  register: async (data: RegisterInput): Promise<RegisterResponse> => {
    return apiRequest<RegisterResponse>("/auth/register", {
      method: "POST",
      body: data,
    });
  },
  login: async (data: LoginInput): Promise<LoginResponse> => {
    return apiRequest<LoginResponse>("/auth/login", {
      method: "POST",
      body: data,
    });
  },
  me: async (): Promise<User> => {
    return apiRequest<User>("/auth/me", { method: "GET" });
  },
};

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

export const authApi = {
    register: async (data: RegisterInput): Promise<RegisterResponse> => {
        const res = await apiRequest('/auth/register', {
            method: 'POST',
            body: data,
        });
        return res.json();
    },
    login: async (data: LoginInput): Promise<LoginResponse> => {
        const res = await apiRequest('/auth/login', {
            method: 'POST',
            body: data,
        });
        return res.json();
    },
}
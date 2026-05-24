import { useMutation } from "@tanstack/react-query";
import { router } from "expo-router";
import { RegisterInput, authApi } from '../api/auth';

export function useRegister() {
    return useMutation({
        mutationFn: (input: RegisterInput) => authApi.register(input),
        onSuccess: () => {
            router.replace('/login');
        },
        onError: (error) => {
            console.error("Registration failed", error);
        }
    });
}

export function useLogin() {
    return useMutation({
        mutationFn: (input: {email: string; password: string}) => authApi.login(input),
        onSuccess: (data) => {
            // Save the token to local storage or context
            router.replace('/(tabs)');
            console.log("Login successful", data);
        },
        onError: (error) => {
            console.error("Login failed", error);
        }
    });
}
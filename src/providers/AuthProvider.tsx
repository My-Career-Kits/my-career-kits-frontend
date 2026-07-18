"use client";
import { createContext, useContext, ReactNode } from "react";
import { usePathname } from "next/navigation";
import axios from "axios";
import api from "@/lib/api";
import type { User } from "@/types";
import { useQuery, useQueryClient } from "@tanstack/react-query";

const AUTH_KEY = ["auth", "me"];
const AUTH_ROUTES = ["/login", "/signup", "/forgot-password", "/reset-password"];

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isError: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  loginWithGoogle: (code: string) => Promise<void>;
  signup: (data: {
    email: string;
    name: string;
    username: string;
    password: string;
    password2: string;
    tc: boolean;
  }) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}

export default function AuthProvider({ children }: { children: ReactNode }) {
  const qc = useQueryClient();
  const pathname = usePathname();
  const isAuthRoute = AUTH_ROUTES.some((route) => pathname?.startsWith(route));

  const {
    data: user = null,
    isLoading,
    isError,
  } = useQuery<User | null>({
    queryKey: AUTH_KEY,
    queryFn: async () => {
      try {
        const response = await api.get("/api/auth/me/");
        return response.data;
      } catch (error) {
        if (axios.isAxiosError(error)) {
          const status = error.response?.status;
          if (!error.response || (status && status >= 500)) {
            throw error;
          }
        }
        return null;
      }
    },
    staleTime: Infinity,
    retry: false,
    enabled: !isAuthRoute,
  });

  const login = async (email: string, password: string) => {
    const response = await api.post("/api/auth/login/", { email, password });
    qc.setQueryData(AUTH_KEY, response.data.user);
  };

  const loginWithGoogle = async (code: string) => {
    const response = await api.post("/api/auth/google/", { code });
    qc.setQueryData(AUTH_KEY, response.data.user);
  };

  const signup = async (data: {
    email: string;
    name: string;
    username: string;
    password: string;
    password2: string;
    tc: boolean;
  }) => {
    const response = await api.post("/api/auth/signup/", data);
    qc.setQueryData(AUTH_KEY, response.data.user);
  };

  const logout = async () => {
    try {
      await api.post("/api/auth/logout/");
    } catch {
      // Ignore — the server clears the cookie regardless
    } finally {
      await qc.cancelQueries({ queryKey: AUTH_KEY });
      qc.clear();
      window.location.href = "/login";
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading: isLoading && !isAuthRoute,
        isError,
        isAuthenticated: !!user,
        login,
        loginWithGoogle,
        signup,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
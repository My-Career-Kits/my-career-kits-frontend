"use client";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";

export function useProtectedRoute() {
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  return (route: string) => {
    if (isAuthenticated) router.push(route);
    else router.push(`/login?redirect=${encodeURIComponent(route)}`);
  };
}

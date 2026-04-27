// src/hooks/use-auth.ts
// Hook for authentication actions with React Query

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { authService } from "@/services/auth.service";
import { useAuthStore } from "@/store/auth.store";
import type { RegisterInput, LoginInput } from "@/lib/validations";
import toast from "react-hot-toast";

export function useAuth() {
  const router = useRouter();
  const qc = useQueryClient();
  const { user, setUser, logout: clearUser } = useAuthStore();

  // Verify current session on mount
  const { isLoading } = useQuery({
    queryKey: ["auth", "me"],
    queryFn: () => authService.me(),
    retry: false,
    staleTime: 5 * 60_000,
    onSuccess: (data) => setUser(data.user),
    onError: () => setUser(null),
  });

  const register = useMutation({
    mutationFn: (data: RegisterInput) => authService.register(data),
    onSuccess: (data) => {
      setUser(data.user);
      toast.success(`Welcome, ${data.user.name}!`);
      router.push("/dashboard");
    },
    onError: (err: Error) => {
      toast.error(err.message || "Registration failed");
    },
  });

  const login = useMutation({
    mutationFn: (data: LoginInput) => authService.login(data),
    onSuccess: (data) => {
      setUser(data.user);
      toast.success(`Welcome back, ${data.user.name}!`);
      router.push("/dashboard");
    },
    onError: (err: Error) => {
      toast.error(err.message || "Login failed");
    },
  });

  const logout = useMutation({
    mutationFn: () => authService.logout(),
    onSuccess: () => {
      clearUser();
      qc.clear();
      router.push("/login");
      toast.success("Logged out");
    },
  });

  return {
    user,
    isLoading,
    isAuthenticated: !!user,
    register,
    login,
    logout,
  };
}

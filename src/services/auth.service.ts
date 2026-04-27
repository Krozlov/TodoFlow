// src/services/auth.service.ts
// Client-side API calls for authentication

import type { User } from "@/types";
import type { RegisterInput, LoginInput } from "@/lib/validations";

async function handleResponse<T>(res: Response): Promise<T> {
  const json = await res.json();
  if (!res.ok) throw new Error(json.error || "Something went wrong");
  return json.data as T;
}

export const authService = {
  async register(data: RegisterInput): Promise<{ user: User }> {
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    return handleResponse<{ user: User }>(res);
  },

  async login(data: LoginInput): Promise<{ user: User }> {
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    return handleResponse<{ user: User }>(res);
  },

  async logout(): Promise<void> {
    await fetch("/api/auth/logout", { method: "POST" });
  },

  async me(): Promise<{ user: User }> {
    const res = await fetch("/api/auth/me");
    return handleResponse<{ user: User }>(res);
  },
};

// src/components/auth/login-form.tsx
"use client";

import { useState } from "react";
import Link from "next/link";
import { Eye, EyeOff } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { loginSchema, type LoginInput } from "@/lib/validations";
import { ZodError } from "zod";

type FormErrors = Partial<Record<keyof LoginInput, string>>;

export function LoginForm() {
  const { login } = useAuth();
  const [form, setForm] = useState<LoginInput>({ email: "", password: "" });
  const [errors, setErrors] = useState<FormErrors>({});
  const [showPassword, setShowPassword] = useState(false);

  const set = (field: keyof LoginInput) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const validated = loginSchema.parse(form);
      setErrors({});
      login.mutate(validated);
    } catch (err) {
      if (err instanceof ZodError) {
        const fieldErrors: FormErrors = {};
        err.errors.forEach((e) => {
          const field = e.path[0] as keyof LoginInput;
          fieldErrors[field] = e.message;
        });
        setErrors(fieldErrors);
      }
    }
  };

  const fillDemo = () => {
    setForm({ email: "demo@todoapp.com", password: "demo1234" });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        label="Email"
        type="email"
        placeholder="you@example.com"
        value={form.email}
        onChange={set("email")}
        error={errors.email}
        autoComplete="email"
        required
      />
      <div className="relative">
        <Input
          label="Password"
          type={showPassword ? "text" : "password"}
          placeholder="Your password"
          value={form.password}
          onChange={set("password")}
          error={errors.password}
          autoComplete="current-password"
          required
        />
        <button
          type="button"
          onClick={() => setShowPassword((v) => !v)}
          className="absolute right-3 top-8 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
        >
          {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>

      {login.error && (
        <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600 dark:border-red-900/30 dark:bg-red-900/10 dark:text-red-400">
          {(login.error as Error).message}
        </p>
      )}

      <Button type="submit" className="w-full" loading={login.isPending}>
        Sign in
      </Button>

      <button
        type="button"
        onClick={fillDemo}
        className="w-full rounded-lg border border-dashed border-slate-200 py-2 text-sm text-slate-500 transition-colors hover:border-violet-300 hover:text-violet-600 dark:border-slate-700 dark:text-slate-400"
      >
        Use demo account
      </button>

      <p className="text-center text-sm text-slate-500 dark:text-slate-400">
        Don't have an account?{" "}
        <Link
          href="/register"
          className="font-medium text-violet-600 hover:underline dark:text-violet-400"
        >
          Sign up
        </Link>
      </p>
    </form>
  );
}

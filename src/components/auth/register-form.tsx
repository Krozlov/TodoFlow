// src/components/auth/register-form.tsx
"use client";

import { useState } from "react";
import Link from "next/link";
import { Eye, EyeOff } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { registerSchema, type RegisterInput } from "@/lib/validations";
import { ZodError } from "zod";

type FormErrors = Partial<Record<keyof RegisterInput, string>>;

export function RegisterForm() {
  const { register } = useAuth();
  const [form, setForm] = useState<RegisterInput>({
    name: "",
    email: "",
    password: "",
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [showPassword, setShowPassword] = useState(false);

  const set = (field: keyof RegisterInput) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const validated = registerSchema.parse(form);
      setErrors({});
      register.mutate(validated);
    } catch (err) {
      if (err instanceof ZodError) {
        const fieldErrors: FormErrors = {};
        err.errors.forEach((e) => {
          const field = e.path[0] as keyof RegisterInput;
          fieldErrors[field] = e.message;
        });
        setErrors(fieldErrors);
      }
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        label="Full name"
        type="text"
        placeholder="Jane Smith"
        value={form.name}
        onChange={set("name")}
        error={errors.name}
        autoComplete="name"
        required
      />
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
          placeholder="Min. 8 characters"
          value={form.password}
          onChange={set("password")}
          error={errors.password}
          autoComplete="new-password"
          hint="Must include uppercase letter and number"
          required
        />
        <button
          type="button"
          onClick={() => setShowPassword((v) => !v)}
          className="absolute right-3 top-8 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
          aria-label="Toggle password visibility"
        >
          {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>

      {register.error && (
        <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600 dark:border-red-900/30 dark:bg-red-900/10 dark:text-red-400">
          {(register.error as Error).message}
        </p>
      )}

      <Button type="submit" className="w-full" loading={register.isPending}>
        Create account
      </Button>

      <p className="text-center text-sm text-slate-500 dark:text-slate-400">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-medium text-violet-600 hover:underline dark:text-violet-400"
        >
          Sign in
        </Link>
      </p>
    </form>
  );
}

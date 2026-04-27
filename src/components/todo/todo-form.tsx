// src/components/todo/todo-form.tsx
"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import type { Todo } from "@/types";
import type { CreateTodoInput } from "@/lib/validations";
import { createTodoSchema } from "@/lib/validations";
import { ZodError } from "zod";

interface TodoFormProps {
  onSubmit: (data: CreateTodoInput) => void;
  onCancel: () => void;
  initialData?: Partial<Todo>;
  isLoading?: boolean;
  submitLabel?: string;
}

type FormErrors = Partial<Record<keyof CreateTodoInput, string>>;

export function TodoForm({
  onSubmit,
  onCancel,
  initialData,
  isLoading,
  submitLabel = "Create Todo",
}: TodoFormProps) {
  const [form, setForm] = useState<CreateTodoInput>({
    title: initialData?.title || "",
    description: initialData?.description || "",
    priority: initialData?.priority || "MEDIUM",
    dueDate: initialData?.dueDate || null,
  });
  const [errors, setErrors] = useState<FormErrors>({});

  const handleChange = (field: keyof CreateTodoInput, value: string | null) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const validated = createTodoSchema.parse(form);
      setErrors({});
      onSubmit(validated);
    } catch (err) {
      if (err instanceof ZodError) {
        const fieldErrors: FormErrors = {};
        err.errors.forEach((e) => {
          const field = e.path[0] as keyof CreateTodoInput;
          fieldErrors[field] = e.message;
        });
        setErrors(fieldErrors);
      }
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        label="Title"
        placeholder="What needs to be done?"
        value={form.title}
        onChange={(e) => handleChange("title", e.target.value)}
        error={errors.title}
        autoFocus
        required
      />
      <Textarea
        label="Description (optional)"
        placeholder="Add more details..."
        value={form.description || ""}
        onChange={(e) => handleChange("description", e.target.value)}
        error={errors.description}
      />
      <div className="grid grid-cols-2 gap-4">
        <Select
          label="Priority"
          value={form.priority}
          onChange={(e) => handleChange("priority", e.target.value)}
          options={[
            { value: "LOW", label: "🟢 Low" },
            { value: "MEDIUM", label: "🟡 Medium" },
            { value: "HIGH", label: "🔴 High" },
          ]}
        />
        <Input
          label="Due date (optional)"
          type="datetime-local"
          value={form.dueDate ? form.dueDate.replace("Z", "") : ""}
          onChange={(e) =>
            handleChange("dueDate", e.target.value ? new Date(e.target.value).toISOString() : null)
          }
        />
      </div>
      <div className="flex justify-end gap-3 pt-2">
        <Button type="button" variant="outline" onClick={onCancel} disabled={isLoading}>
          Cancel
        </Button>
        <Button type="submit" loading={isLoading}>
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}

// src/components/todo/todo-card.tsx
"use client";

import { useState } from "react";
import { format } from "date-fns";
import { Edit2, Trash2, Calendar, CheckCircle2, Circle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { TodoForm } from "./todo-form";
import { useUpdateTodo, useDeleteTodo, useToggleTodo } from "@/hooks/use-todos";
import type { Todo } from "@/types";
import { cn } from "@/lib/utils";

interface TodoCardProps {
  todo: Todo;
}

const priorityConfig = {
  LOW: { label: "Low", variant: "success" as const },
  MEDIUM: { label: "Medium", variant: "warning" as const },
  HIGH: { label: "High", variant: "danger" as const },
};

export function TodoCard({ todo }: TodoCardProps) {
  const [isEditOpen, setEditOpen] = useState(false);
  const [isDeleteOpen, setDeleteOpen] = useState(false);

  const updateMutation = useUpdateTodo();
  const deleteMutation = useDeleteTodo();
  const toggleMutation = useToggleTodo();

  const isComplete = todo.status === "COMPLETED";
  const priority = priorityConfig[todo.priority];

  const handleToggle = () => {
    toggleMutation.mutate({ id: todo.id, completed: !isComplete });
  };

  const handleUpdate = (data: Parameters<typeof updateMutation.mutate>[0]["data"]) => {
    updateMutation.mutate(
      { id: todo.id, data },
      { onSuccess: () => setEditOpen(false) }
    );
  };

  const handleDelete = () => {
    deleteMutation.mutate(todo.id, {
      onSuccess: () => setDeleteOpen(false),
    });
  };

  return (
    <>
      <div
        className={cn(
          "group relative rounded-xl border bg-white p-4 transition-all duration-200",
          "hover:shadow-md hover:shadow-slate-200/60 dark:hover:shadow-slate-900/60",
          "dark:bg-slate-900/80 dark:border-slate-800",
          isComplete
            ? "border-slate-100 dark:border-slate-800/50 opacity-75"
            : "border-slate-200"
        )}
      >
        <div className="flex items-start gap-3">
          {/* Checkbox toggle */}
          <button
            onClick={handleToggle}
            disabled={toggleMutation.isPending}
            className="mt-0.5 shrink-0 text-slate-300 transition-colors hover:text-violet-500 dark:text-slate-600 dark:hover:text-violet-400"
            aria-label={isComplete ? "Mark incomplete" : "Mark complete"}
          >
            {isComplete ? (
              <CheckCircle2 className="h-5 w-5 text-emerald-500" />
            ) : (
              <Circle className="h-5 w-5" />
            )}
          </button>

          {/* Content */}
          <div className="min-w-0 flex-1">
            <p
              className={cn(
                "font-medium text-slate-800 dark:text-slate-200 leading-snug",
                isComplete && "line-through text-slate-400 dark:text-slate-500"
              )}
            >
              {todo.title}
            </p>
            {todo.description && (
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400 line-clamp-2">
                {todo.description}
              </p>
            )}
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <Badge variant={priority.variant}>{priority.label}</Badge>
              {todo.dueDate && (
                <span className="flex items-center gap-1 text-xs text-slate-400 dark:text-slate-500">
                  <Calendar className="h-3 w-3" />
                  {format(new Date(todo.dueDate), "MMM d")}
                </span>
              )}
              <span className="text-xs text-slate-400 dark:text-slate-600">
                {format(new Date(todo.createdAt), "MMM d, yyyy")}
              </span>
            </div>
          </div>

          {/* Actions — visible on hover */}
          <div className="flex shrink-0 items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setEditOpen(true)}
              aria-label="Edit todo"
              className="h-8 w-8"
            >
              <Edit2 className="h-3.5 w-3.5" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setDeleteOpen(true)}
              aria-label="Delete todo"
              className="h-8 w-8 hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-900/20"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      </div>

      {/* Edit modal */}
      <Modal
        isOpen={isEditOpen}
        onClose={() => setEditOpen(false)}
        title="Edit Todo"
      >
        <TodoForm
          onSubmit={handleUpdate}
          onCancel={() => setEditOpen(false)}
          initialData={todo}
          isLoading={updateMutation.isPending}
          submitLabel="Save changes"
        />
      </Modal>

      {/* Delete confirmation */}
      <ConfirmDialog
        isOpen={isDeleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={handleDelete}
        title="Delete Todo"
        message={`Are you sure you want to delete "${todo.title}"? This cannot be undone.`}
        isLoading={deleteMutation.isPending}
      />
    </>
  );
}

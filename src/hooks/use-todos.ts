// src/hooks/use-todos.ts
// React Query hooks for all todo operations — provides caching, refetching, and optimistic updates

import {
  useQuery,
  useMutation,
  useQueryClient,
  keepPreviousData,
} from "@tanstack/react-query";
import { todoService } from "@/services/todo.service";
import { useFilterStore } from "@/store/filter.store";
import type { CreateTodoInput, UpdateTodoInput } from "@/lib/validations";
import toast from "react-hot-toast";

export const TODO_KEYS = {
  all: ["todos"] as const,
  lists: () => [...TODO_KEYS.all, "list"] as const,
  list: (filters: object) => [...TODO_KEYS.lists(), filters] as const,
  detail: (id: string) => [...TODO_KEYS.all, "detail", id] as const,
};

// ─── List Query ───────────────────────────────────────────────────────────────

export function useTodos() {
  const filters = useFilterStore();

  return useQuery({
    queryKey: TODO_KEYS.list(filters),
    queryFn: () =>
      todoService.getAll({
        search: filters.search,
        status: filters.status,
        priority: filters.priority,
        page: filters.page,
        pageSize: filters.pageSize,
      }),
    placeholderData: keepPreviousData, // keeps previous data while loading next page
    staleTime: 30_000, // 30 seconds
  });
}

// ─── Create ───────────────────────────────────────────────────────────────────

export function useCreateTodo() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateTodoInput) => todoService.create(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: TODO_KEYS.lists() });
      toast.success("Todo created!");
    },
    onError: (err: Error) => {
      toast.error(err.message || "Failed to create todo");
    },
  });
}

// ─── Update ───────────────────────────────────────────────────────────────────

export function useUpdateTodo() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateTodoInput }) =>
      todoService.update(id, data),
    onSuccess: (result) => {
      qc.invalidateQueries({ queryKey: TODO_KEYS.lists() });
      qc.setQueryData(TODO_KEYS.detail(result.todo.id), result);
    },
    onError: (err: Error) => {
      toast.error(err.message || "Failed to update todo");
    },
  });
}

// ─── Delete ───────────────────────────────────────────────────────────────────

export function useDeleteTodo() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => todoService.delete(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: TODO_KEYS.lists() });
      toast.success("Todo deleted");
    },
    onError: (err: Error) => {
      toast.error(err.message || "Failed to delete todo");
    },
  });
}

// ─── Toggle Status ────────────────────────────────────────────────────────────

export function useToggleTodo() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: ({ id, completed }: { id: string; completed: boolean }) =>
      todoService.update(id, {
        status: completed ? "COMPLETED" : "INCOMPLETE",
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: TODO_KEYS.lists() });
    },
    onError: (err: Error) => {
      toast.error(err.message || "Failed to update status");
    },
  });
}

// ─── Mark All Complete ────────────────────────────────────────────────────────

export function useMarkAllComplete() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: () => todoService.markAllComplete(),
    onSuccess: (result) => {
      qc.invalidateQueries({ queryKey: TODO_KEYS.lists() });
      toast.success(`Marked ${result.updated} todos as complete`);
    },
    onError: (err: Error) => {
      toast.error(err.message || "Failed to mark todos complete");
    },
  });
}

// ─── Bulk Delete ──────────────────────────────────────────────────────────────

export function useBulkDelete() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: (ids: string[]) => todoService.bulkDelete(ids),
    onSuccess: (result) => {
      qc.invalidateQueries({ queryKey: TODO_KEYS.lists() });
      toast.success(`Deleted ${result.deleted} todos`);
    },
    onError: (err: Error) => {
      toast.error(err.message || "Failed to delete todos");
    },
  });
}

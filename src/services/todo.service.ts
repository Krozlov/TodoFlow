// src/services/todo.service.ts
// Client-side API calls for todo operations

import type { Todo, PaginatedTodos, TodoFilters } from "@/types";
import type { CreateTodoInput, UpdateTodoInput } from "@/lib/validations";

const BASE = "/api/todos";

async function handleResponse<T>(res: Response): Promise<T> {
  const json = await res.json();
  if (!res.ok) {
    throw new Error(json.error || "Something went wrong");
  }
  return json.data as T;
}

export const todoService = {
  async getAll(filters: TodoFilters = {}): Promise<PaginatedTodos> {
    const params = new URLSearchParams();
    if (filters.search) params.set("search", filters.search);
    if (filters.status) params.set("status", filters.status);
    if (filters.priority) params.set("priority", filters.priority);
    if (filters.page) params.set("page", String(filters.page));
    if (filters.pageSize) params.set("pageSize", String(filters.pageSize));

    const res = await fetch(`${BASE}?${params}`);
    return handleResponse<PaginatedTodos>(res);
  },

  async getOne(id: string): Promise<{ todo: Todo }> {
    const res = await fetch(`${BASE}/${id}`);
    return handleResponse<{ todo: Todo }>(res);
  },

  async create(data: CreateTodoInput): Promise<{ todo: Todo }> {
    const res = await fetch(BASE, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    return handleResponse<{ todo: Todo }>(res);
  },

  async update(id: string, data: UpdateTodoInput): Promise<{ todo: Todo }> {
    const res = await fetch(`${BASE}/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    return handleResponse<{ todo: Todo }>(res);
  },

  async delete(id: string): Promise<void> {
    const res = await fetch(`${BASE}/${id}`, { method: "DELETE" });
    return handleResponse<void>(res);
  },

  async markAllComplete(): Promise<{ updated: number }> {
    const res = await fetch(`${BASE}/bulk`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "COMPLETED" }),
    });
    return handleResponse<{ updated: number }>(res);
  },

  async bulkDelete(ids: string[]): Promise<{ deleted: number }> {
    const res = await fetch(`${BASE}/bulk`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids }),
    });
    return handleResponse<{ deleted: number }>(res);
  },
};

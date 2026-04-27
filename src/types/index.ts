// src/types/index.ts
// Shared TypeScript types used across the application

export type TodoStatus = "INCOMPLETE" | "COMPLETED";
export type Priority = "LOW" | "MEDIUM" | "HIGH";

export interface User {
  id: string;
  email: string;
  name: string;
  createdAt: string;
  updatedAt: string;
}

export interface Todo {
  id: string;
  title: string;
  description?: string | null;
  status: TodoStatus;
  priority: Priority;
  dueDate?: string | null;
  createdAt: string;
  updatedAt: string;
  userId: string;
}

export interface PaginatedTodos {
  todos: Todo[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface TodoFilters {
  search?: string;
  status?: TodoStatus | "ALL";
  priority?: Priority | "ALL";
  page?: number;
  pageSize?: number;
}

export interface ApiResponse<T = void> {
  data?: T;
  error?: string;
  message?: string;
}

export interface AuthUser {
  id: string;
  email: string;
  name: string;
}

export interface JwtPayload {
  sub: string;
  email: string;
  name: string;
  iat: number;
  exp: number;
}

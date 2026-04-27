// src/store/filter.store.ts
// Persists todo filter state across navigation

import { create } from "zustand";
import type { TodoFilters } from "@/types";

interface FilterState extends TodoFilters {
  setSearch: (search: string) => void;
  setStatus: (status: TodoFilters["status"]) => void;
  setPriority: (priority: TodoFilters["priority"]) => void;
  setPage: (page: number) => void;
  resetFilters: () => void;
}

const defaultFilters: TodoFilters = {
  search: "",
  status: "ALL",
  priority: "ALL",
  page: 1,
  pageSize: 10,
};

export const useFilterStore = create<FilterState>()((set) => ({
  ...defaultFilters,
  setSearch: (search) => set({ search, page: 1 }),
  setStatus: (status) => set({ status, page: 1 }),
  setPriority: (priority) => set({ priority, page: 1 }),
  setPage: (page) => set({ page }),
  resetFilters: () => set(defaultFilters),
}));

// src/components/todo/todo-filters.tsx
"use client";

import { useCallback } from "react";
import { Search, X, SlidersHorizontal } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { useFilterStore } from "@/store/filter.store";
import { cn } from "@/lib/utils";

export function TodoFilters() {
  const { search, status, priority, setSearch, setStatus, setPriority, resetFilters } =
    useFilterStore();

  const hasActiveFilters =
    search || status !== "ALL" || priority !== "ALL";

  const handleSearchChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => setSearch(e.target.value),
    [setSearch]
  );

  return (
    <div className="space-y-3">
      {/* Search bar */}
      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          placeholder="Search todos..."
          value={search || ""}
          onChange={handleSearchChange}
          className={cn(
            "w-full rounded-lg border border-slate-200 bg-white py-2.5 pl-10 pr-10 text-sm text-slate-900 placeholder:text-slate-400",
            "focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/20",
            "dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100",
            "dark:focus:border-violet-400 dark:focus:ring-violet-400/20"
          )}
        />
        {search && (
          <button
            onClick={() => setSearch("")}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Filter row */}
      <div className="flex items-center gap-2">
        <SlidersHorizontal className="h-4 w-4 shrink-0 text-slate-400" />
        <div className="grid flex-1 grid-cols-2 gap-2">
          <Select
            value={status || "ALL"}
            onChange={(e) =>
              setStatus(e.target.value as Parameters<typeof setStatus>[0])
            }
            options={[
              { value: "ALL", label: "All status" },
              { value: "INCOMPLETE", label: "Incomplete" },
              { value: "COMPLETED", label: "Completed" },
            ]}
            aria-label="Filter by status"
          />
          <Select
            value={priority || "ALL"}
            onChange={(e) =>
              setPriority(e.target.value as Parameters<typeof setPriority>[0])
            }
            options={[
              { value: "ALL", label: "All priority" },
              { value: "HIGH", label: "🔴 High" },
              { value: "MEDIUM", label: "🟡 Medium" },
              { value: "LOW", label: "🟢 Low" },
            ]}
            aria-label="Filter by priority"
          />
        </div>
        {hasActiveFilters && (
          <Button variant="ghost" size="sm" onClick={resetFilters} className="shrink-0 text-xs">
            Clear
          </Button>
        )}
      </div>
    </div>
  );
}

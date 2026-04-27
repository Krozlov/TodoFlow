// src/components/todo/todo-list.tsx
"use client";

import { useState } from "react";
import { Plus, CheckCheck, Trash2 } from "lucide-react";
import { TodoCard } from "./todo-card";
import { TodoFilters } from "./todo-filters";
import { TodoForm } from "./todo-form";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Pagination } from "@/components/ui/pagination";
import { TodoSkeleton } from "@/components/ui/skeleton";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  useTodos,
  useCreateTodo,
  useMarkAllComplete,
  useBulkDelete,
} from "@/hooks/use-todos";
import { useFilterStore } from "@/store/filter.store";

export function TodoList() {
  const [isCreateOpen, setCreateOpen] = useState(false);
  const [isMarkAllOpen, setMarkAllOpen] = useState(false);

  const { data, isLoading, isError, error } = useTodos();
  const createMutation = useCreateTodo();
  const markAllMutation = useMarkAllComplete();
  const bulkDeleteMutation = useBulkDelete();
  const { page, setPage } = useFilterStore();

  const handleCreate = (formData: Parameters<typeof createMutation.mutate>[0]) => {
    createMutation.mutate(formData, { onSuccess: () => setCreateOpen(false) });
  };

  const handleMarkAll = () => {
    markAllMutation.mutate(undefined, { onSuccess: () => setMarkAllOpen(false) });
  };

  const handleDeleteCompleted = () => {
    const completedIds = data?.todos
      .filter((t) => t.status === "COMPLETED")
      .map((t) => t.id) || [];
    if (completedIds.length > 0) {
      bulkDeleteMutation.mutate(completedIds);
    }
  };

  const completedCount = data?.todos.filter((t) => t.status === "COMPLETED").length || 0;

  return (
    <div className="space-y-5">
      {/* Header actions */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            My Todos
          </h1>
          {data && (
            <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
              {data.total} total · {completedCount} completed
            </p>
          )}
        </div>
        <div className="flex items-center gap-2">
          {completedCount > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleDeleteCompleted}
              className="hidden text-slate-500 sm:flex"
            >
              <Trash2 className="h-4 w-4" />
              Clear done
            </Button>
          )}
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setMarkAllOpen(true)}
            className="hidden sm:flex"
          >
            <CheckCheck className="h-4 w-4" />
            Mark all done
          </Button>
          <Button onClick={() => setCreateOpen(true)}>
            <Plus className="h-4 w-4" />
            Add todo
          </Button>
        </div>
      </div>

      {/* Filters */}
      <TodoFilters />

      {/* List */}
      <div className="space-y-2">
        {isLoading ? (
          Array.from({ length: 5 }).map((_, i) => <TodoSkeleton key={i} />)
        ) : isError ? (
          <div className="rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-600 dark:border-red-900/30 dark:bg-red-900/10 dark:text-red-400">
            {(error as Error)?.message || "Failed to load todos. Please try again."}
          </div>
        ) : !data?.todos.length ? (
          <EmptyState
            title="No todos found"
            description={
              data?.total === 0
                ? "You haven't added any todos yet. Start by clicking 'Add todo'."
                : "No todos match your current filters. Try adjusting them."
            }
            action={
              <Button onClick={() => setCreateOpen(true)}>
                <Plus className="h-4 w-4" />
                Add your first todo
              </Button>
            }
          />
        ) : (
          data.todos.map((todo) => <TodoCard key={todo.id} todo={todo} />)
        )}
      </div>

      {/* Pagination */}
      {data && (
        <Pagination
          page={page || 1}
          totalPages={data.totalPages}
          onPageChange={setPage}
          total={data.total}
          pageSize={data.pageSize}
        />
      )}

      {/* Create modal */}
      <Modal
        isOpen={isCreateOpen}
        onClose={() => setCreateOpen(false)}
        title="Add New Todo"
      >
        <TodoForm
          onSubmit={handleCreate}
          onCancel={() => setCreateOpen(false)}
          isLoading={createMutation.isPending}
        />
      </Modal>

      {/* Mark all confirm */}
      <ConfirmDialog
        isOpen={isMarkAllOpen}
        onClose={() => setMarkAllOpen(false)}
        onConfirm={handleMarkAll}
        title="Mark All Complete"
        message="This will mark all todos as completed. Continue?"
        confirmLabel="Mark all done"
        isLoading={markAllMutation.isPending}
      />
    </div>
  );
}

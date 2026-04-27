// src/app/dashboard/page.tsx
import type { Metadata } from "next";
import { Navbar } from "@/components/layout/navbar";
import { TodoList } from "@/components/todo/todo-list";

export const metadata: Metadata = { title: "Dashboard — TodoFlow" };

export default function DashboardPage() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <Navbar />
      <main className="mx-auto max-w-3xl px-4 py-8">
        <TodoList />
      </main>
    </div>
  );
}

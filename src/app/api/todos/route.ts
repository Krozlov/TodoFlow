// src/app/api/todos/route.ts
// GET  /api/todos  — paginated, filtered list of todos
// POST /api/todos  — create a new todo

import { NextRequest } from "next/server";
import { ZodError } from "zod";
import { prisma } from "@/lib/prisma";
import { getAuthUser } from "@/lib/auth";
import { createTodoSchema, todoFiltersSchema } from "@/lib/validations";
import {
  successResponse,
  errorResponse,
  validationErrorResponse,
  unauthorizedResponse,
  serverErrorResponse,
} from "@/lib/api-utils";
import { Prisma, TodoStatus, Priority } from "@prisma/client";

// ─── GET ──────────────────────────────────────────────────────────────────────

export async function GET(req: NextRequest) {
  try {
    const user = await getAuthUser(req);
    if (!user) return unauthorizedResponse();

    const { searchParams } = req.nextUrl;
    const filters = todoFiltersSchema.parse({
      search: searchParams.get("search") || undefined,
      status: searchParams.get("status") || "ALL",
      priority: searchParams.get("priority") || "ALL",
      page: searchParams.get("page") || 1,
      pageSize: searchParams.get("pageSize") || 10,
    });

    // Build dynamic where clause
    const where: Prisma.TodoWhereInput = {
      userId: user.sub,
      ...(filters.status !== "ALL" && { status: filters.status as TodoStatus }),
      ...(filters.priority !== "ALL" && { priority: filters.priority as Priority }),
      ...(filters.search && {
        OR: [
          { title: { contains: filters.search, mode: "insensitive" } },
          { description: { contains: filters.search, mode: "insensitive" } },
        ],
      }),
    };

    const [todos, total] = await Promise.all([
      prisma.todo.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (filters.page - 1) * filters.pageSize,
        take: filters.pageSize,
      }),
      prisma.todo.count({ where }),
    ]);

    return successResponse({
      todos,
      total,
      page: filters.page,
      pageSize: filters.pageSize,
      totalPages: Math.ceil(total / filters.pageSize),
    });
  } catch (err) {
    if (err instanceof ZodError) return validationErrorResponse(err);
    return serverErrorResponse(err);
  }
}

// ─── POST ─────────────────────────────────────────────────────────────────────

export async function POST(req: NextRequest) {
  try {
    const user = await getAuthUser(req);
    if (!user) return unauthorizedResponse();

    const body = await req.json();
    const validated = createTodoSchema.parse(body);

    const todo = await prisma.todo.create({
      data: { ...validated, userId: user.sub },
    });

    return successResponse({ todo }, 201);
  } catch (err) {
    if (err instanceof ZodError) return validationErrorResponse(err);
    return serverErrorResponse(err);
  }
}

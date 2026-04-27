// src/app/api/todos/[id]/route.ts
// GET    /api/todos/:id — get a single todo
// PATCH  /api/todos/:id — update a todo
// DELETE /api/todos/:id — delete a todo

import { NextRequest } from "next/server";
import { ZodError } from "zod";
import { prisma } from "@/lib/prisma";
import { getAuthUser } from "@/lib/auth";
import { updateTodoSchema } from "@/lib/validations";
import {
  successResponse,
  validationErrorResponse,
  unauthorizedResponse,
  notFoundResponse,
  serverErrorResponse,
} from "@/lib/api-utils";

interface Params {
  params: { id: string };
}

/** Verify the todo exists and belongs to the current user */
async function getOwnedTodo(todoId: string, userId: string) {
  return prisma.todo.findFirst({ where: { id: todoId, userId } });
}

// ─── GET ──────────────────────────────────────────────────────────────────────

export async function GET(req: NextRequest, { params }: Params) {
  try {
    const user = await getAuthUser(req);
    if (!user) return unauthorizedResponse();

    const todo = await getOwnedTodo(params.id, user.sub);
    if (!todo) return notFoundResponse("Todo");

    return successResponse({ todo });
  } catch (err) {
    return serverErrorResponse(err);
  }
}

// ─── PATCH ────────────────────────────────────────────────────────────────────

export async function PATCH(req: NextRequest, { params }: Params) {
  try {
    const user = await getAuthUser(req);
    if (!user) return unauthorizedResponse();

    const existing = await getOwnedTodo(params.id, user.sub);
    if (!existing) return notFoundResponse("Todo");

    const body = await req.json();
    const validated = updateTodoSchema.parse(body);

    const todo = await prisma.todo.update({
      where: { id: params.id },
      data: validated,
    });

    return successResponse({ todo });
  } catch (err) {
    if (err instanceof ZodError) return validationErrorResponse(err);
    return serverErrorResponse(err);
  }
}

// ─── DELETE ───────────────────────────────────────────────────────────────────

export async function DELETE(req: NextRequest, { params }: Params) {
  try {
    const user = await getAuthUser(req);
    if (!user) return unauthorizedResponse();

    const existing = await getOwnedTodo(params.id, user.sub);
    if (!existing) return notFoundResponse("Todo");

    await prisma.todo.delete({ where: { id: params.id } });

    return successResponse({ message: "Todo deleted successfully" });
  } catch (err) {
    return serverErrorResponse(err);
  }
}

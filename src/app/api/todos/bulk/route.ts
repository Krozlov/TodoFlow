// src/app/api/todos/bulk/route.ts
// PATCH /api/todos/bulk — bulk update todos (e.g., mark all complete)
// DELETE /api/todos/bulk — bulk delete todos

import { NextRequest } from "next/server";
import { z, ZodError } from "zod";
import { prisma } from "@/lib/prisma";
import { getAuthUser } from "@/lib/auth";
import {
  successResponse,
  validationErrorResponse,
  unauthorizedResponse,
  serverErrorResponse,
} from "@/lib/api-utils";

const bulkUpdateSchema = z.object({
  ids: z.array(z.string()).optional(), // if empty, applies to all
  status: z.enum(["INCOMPLETE", "COMPLETED"]),
});

const bulkDeleteSchema = z.object({
  ids: z.array(z.string()).min(1, "At least one ID required"),
});

export async function PATCH(req: NextRequest) {
  try {
    const user = await getAuthUser(req);
    if (!user) return unauthorizedResponse();

    const body = await req.json();
    const { ids, status } = bulkUpdateSchema.parse(body);

    const where = {
      userId: user.sub,
      ...(ids && ids.length > 0 ? { id: { in: ids } } : {}),
    };

    const result = await prisma.todo.updateMany({ where, data: { status } });

    return successResponse({ updated: result.count });
  } catch (err) {
    if (err instanceof ZodError) return validationErrorResponse(err);
    return serverErrorResponse(err);
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const user = await getAuthUser(req);
    if (!user) return unauthorizedResponse();

    const body = await req.json();
    const { ids } = bulkDeleteSchema.parse(body);

    const result = await prisma.todo.deleteMany({
      where: { userId: user.sub, id: { in: ids } },
    });

    return successResponse({ deleted: result.count });
  } catch (err) {
    if (err instanceof ZodError) return validationErrorResponse(err);
    return serverErrorResponse(err);
  }
}

// src/app/api/auth/register/route.ts
// POST /api/auth/register — creates a new user account

import { NextRequest } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { createToken, setAuthCookie } from "@/lib/auth";
import { registerSchema } from "@/lib/validations";
import {
  successResponse,
  errorResponse,
  validationErrorResponse,
  serverErrorResponse,
} from "@/lib/api-utils";
import { ZodError } from "zod";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validated = registerSchema.parse(body);

    // Check for existing user
    const existing = await prisma.user.findUnique({
      where: { email: validated.email },
    });
    if (existing) {
      return errorResponse("An account with this email already exists", 409);
    }

    // Hash password with cost factor 12
    const hashedPassword = await bcrypt.hash(validated.password, 12);

    // Create user
    const user = await prisma.user.create({
      data: {
        name: validated.name,
        email: validated.email,
        password: hashedPassword,
      },
      select: { id: true, email: true, name: true },
    });

    // Issue JWT and set cookie
    const token = await createToken(user);
    await setAuthCookie(token);

    return successResponse(
      { user: { id: user.id, email: user.email, name: user.name } },
      201
    );
  } catch (err) {
    if (err instanceof ZodError) return validationErrorResponse(err);
    return serverErrorResponse(err);
  }
}

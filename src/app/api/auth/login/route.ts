// src/app/api/auth/login/route.ts
// POST /api/auth/login — authenticates a user and sets the auth cookie

import { NextRequest } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { createToken, setAuthCookie } from "@/lib/auth";
import { loginSchema } from "@/lib/validations";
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
    const validated = loginSchema.parse(body);

    // Find user by email
    const user = await prisma.user.findUnique({
      where: { email: validated.email },
    });

    // Use constant-time comparison to prevent timing attacks
    const passwordMatch = user
      ? await bcrypt.compare(validated.password, user.password)
      : await bcrypt.compare(validated.password, "$2b$12$placeholder.hash.for.timing");

    if (!user || !passwordMatch) {
      return errorResponse("Invalid email or password", 401);
    }

    const authUser = { id: user.id, email: user.email, name: user.name };
    const token = await createToken(authUser);
    await setAuthCookie(token);

    return successResponse({ user: authUser });
  } catch (err) {
    if (err instanceof ZodError) return validationErrorResponse(err);
    return serverErrorResponse(err);
  }
}

// src/app/api/auth/logout/route.ts
// POST /api/auth/logout — clears the auth cookie

import { clearAuthCookie } from "@/lib/auth";
import { successResponse } from "@/lib/api-utils";

export async function POST() {
  await clearAuthCookie();
  return successResponse({ message: "Logged out successfully" });
}

// src/app/api/auth/login/route.ts
// POST /api/auth/login
// Authenticates a user and returns a JWT token.
// Business logic is delegated to the service layer.

import { NextRequest } from "next/server";
import * as userService from "@/services/user.service";
import { successResponse } from "@/utils/response";
import { handleApiError } from "@/utils/error";
import { validateLoginBody } from "@/utils/validation";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const { username, password } = validateLoginBody(body);

    const result = await userService.login(username, password);
    return successResponse(result, 200);
  } catch (err: unknown) {
    return handleApiError(err, "Login gagal", 401);
  }
}

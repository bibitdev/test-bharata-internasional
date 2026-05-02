// src/app/api/users/route.ts
// GET  /api/users — list all users (admin only)
// POST /api/users — create user (admin only)

import { NextRequest } from "next/server";
import * as userService from "@/services/user.service";
import { verifyRequest } from "@/lib/auth";
import { errorResponse, successResponse } from "@/utils/response";
import { handleApiError } from "@/utils/error";
import { validateUserCreateBody } from "@/utils/validation";

export async function GET(request: NextRequest) {
  try {
    const user = verifyRequest(request);
    if (!user) return errorResponse("Unauthorized", 401);
    if (user.role !== "admin") return errorResponse("Forbidden", 403);

    const data = await userService.getAllUsers();
    return successResponse(data);
  } catch (err: unknown) {
    return handleApiError(err, "Gagal mengambil data", 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = verifyRequest(request);
    if (!user) return errorResponse("Unauthorized", 401);
    if (user.role !== "admin") return errorResponse("Forbidden", 403);

    const body = await request.json();
    const data = await userService.createUser(validateUserCreateBody(body));
    return successResponse(data, 201);
  } catch (err: unknown) {
    return handleApiError(err, "Gagal membuat user", 400);
  }
}

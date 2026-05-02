// src/app/api/users/[id]/route.ts
// GET    /api/users/:id — get single user (admin only)
// PUT    /api/users/:id — update user (admin only)
// DELETE /api/users/:id — delete user (admin only)

import { NextRequest } from "next/server";
import * as userService from "@/services/user.service";
import { verifyRequest } from "@/lib/auth";
import { errorResponse, successResponse } from "@/utils/response";
import { handleApiError } from "@/utils/error";
import { validateUserUpdateBody } from "@/utils/validation";

type Params = Promise<{ id: string }>;

function adminOnly(request: NextRequest) {
  const user = verifyRequest(request);
  if (!user) return { error: errorResponse("Unauthorized", 401), user: null };
  if (user.role !== "admin") return { error: errorResponse("Forbidden", 403), user: null };
  return { error: null, user };
}

export async function GET(request: NextRequest, { params }: { params: Params }) {
  try {
    const { error } = adminOnly(request);
    if (error) return error;

    const { id } = await params;
    const data = await userService.getUserById(id);
    return successResponse(data);
  } catch (err: unknown) {
    return handleApiError(err, "User tidak ditemukan", 404);
  }
}

export async function PUT(request: NextRequest, { params }: { params: Params }) {
  try {
    const { error } = adminOnly(request);
    if (error) return error;

    const { id } = await params;
    const body = await request.json();
    const data = await userService.updateUser(id, validateUserUpdateBody(body));
    return successResponse(data);
  } catch (err: unknown) {
    return handleApiError(err, "Gagal mengupdate user", 400);
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Params }) {
  try {
    const { error } = adminOnly(request);
    if (error) return error;

    const { id } = await params;
    await userService.deleteUser(id);
    return successResponse({ deleted: true });
  } catch (err: unknown) {
    return handleApiError(err, "Gagal menghapus user", 400);
  }
}

// src/app/api/barang/route.ts
// GET  /api/barang — list all items
// POST /api/barang — create item (admin only)

import { NextRequest } from "next/server";
import * as barangService from "@/services/barang.service";
import { verifyRequest } from "@/lib/auth";
import { errorResponse, successResponse } from "@/utils/response";
import { handleApiError } from "@/utils/error";
import { validateBarangCreateBody } from "@/utils/validation";

export async function GET(request: NextRequest) {
  try {
    const user = verifyRequest(request);
    if (!user) return errorResponse("Unauthorized", 401);

    const data = await barangService.getAllBarang();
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
    const data = await barangService.createBarang(validateBarangCreateBody(body));
    return successResponse(data, 201);
  } catch (err: unknown) {
    return handleApiError(err, "Gagal membuat barang", 400);
  }
}

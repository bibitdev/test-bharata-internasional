// src/app/api/barang/[id]/route.ts
// GET    /api/barang/:id — get single item
// PUT    /api/barang/:id — update item (admin only)
// DELETE /api/barang/:id — delete item (admin only)

import { NextRequest } from "next/server";
import * as barangService from "@/services/barang.service";
import { verifyRequest } from "@/lib/auth";
import { errorResponse, successResponse } from "@/utils/response";
import { handleApiError } from "@/utils/error";
import { validateBarangUpdateBody } from "@/utils/validation";

type Params = Promise<{ id: string }>;

export async function GET(request: NextRequest, { params }: { params: Params }) {
  try {
    const user = verifyRequest(request);
    if (!user) return errorResponse("Unauthorized", 401);

    const { id } = await params;
    const data = await barangService.getBarangById(id);
    return successResponse(data);
  } catch (err: unknown) {
    return handleApiError(err, "Gagal mengambil data", 404);
  }
}

export async function PUT(request: NextRequest, { params }: { params: Params }) {
  try {
    const user = verifyRequest(request);
    if (!user) return errorResponse("Unauthorized", 401);
    if (user.role !== "admin") return errorResponse("Forbidden", 403);

    const { id } = await params;
    const body = await request.json();
    const data = await barangService.updateBarang(id, validateBarangUpdateBody(body));
    return successResponse(data);
  } catch (err: unknown) {
    return handleApiError(err, "Gagal mengupdate barang", 400);
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Params }) {
  try {
    const user = verifyRequest(request);
    if (!user) return errorResponse("Unauthorized", 401);
    if (user.role !== "admin") return errorResponse("Forbidden", 403);

    const { id } = await params;
    await barangService.deleteBarang(id);
    return successResponse({ deleted: true });
  } catch (err: unknown) {
    return handleApiError(err, "Gagal menghapus barang", 400);
  }
}

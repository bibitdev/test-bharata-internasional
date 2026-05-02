// src/app/api/transaksi/route.ts
// GET  /api/transaksi — list all transactions
// POST /api/transaksi — create transaction (updates stock atomically + emits socket event)

import { NextRequest } from "next/server";
import * as transaksiService from "@/services/transaksi.service";
import { verifyRequest } from "@/lib/auth";
import { errorResponse, successResponse } from "@/utils/response";
import { TipeTransaksi } from "@prisma/client";
import { emitStokUpdate } from "@/lib/socket";
import { handleApiError } from "@/utils/error";
import { validateTransaksiCreateBody } from "@/utils/validation";


export async function GET(request: NextRequest) {
  try {
    const user = verifyRequest(request);
    if (!user) return errorResponse("Unauthorized", 401);

    const data = await transaksiService.getAllTransaksi();
    return successResponse(data);
  } catch (err: unknown) {
    return handleApiError(err, "Gagal mengambil data", 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = verifyRequest(request);
    if (!user) return errorResponse("Unauthorized", 401);

    const body = await request.json();
    const { idBarang, tipeTransaksi, jumlah, tanggal } = validateTransaksiCreateBody(body);

    const result = await transaksiService.createTransaksiWithStok({
      idBarang,
      idUser: user.id,
      tipeTransaksi: tipeTransaksi as TipeTransaksi,
      jumlah,
      tanggal,
    });

    // Broadcast updated stock to all connected Socket.io clients
    emitStokUpdate({ id: result.barang.id, nama: result.barang.nama, stok: result.barang.stok });

    return successResponse(result, 201);
  } catch (err: unknown) {
    return handleApiError(err, "Gagal membuat transaksi", 400);
  }
}

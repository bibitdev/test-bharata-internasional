// src/services/transaksi.service.ts
// Business logic for stock transactions.
//
// RACE CONDITION PREVENTION:
// All stock mutations happen inside a Prisma interactive transaction.
// The barang row is locked with SELECT FOR UPDATE before reading
// and updating the stock. This serialises concurrent writes to the
// same barang, guaranteeing consistency under load.

import { TipeTransaksi } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { adjustStok } from "@/repositories/barang.repo";
import { createTransaksi, findAllTransaksi, findTransaksiById } from "@/repositories/transaksi.repo";
import { AppError } from "@/utils/error";

export async function getAllTransaksi() {
  return findAllTransaksi();
}

export async function getTransaksiById(id: string) {
  const t = await findTransaksiById(id);
  if (!t) throw new AppError("Transaksi tidak ditemukan", 404);
  return t;
}

/**
 * Creates a transaction and atomically adjusts the barang stock.
 *
 * Uses an interactive Prisma transaction so that:
 * 1. The barang row is locked (SELECT FOR UPDATE) before reading its stok.
 * 2. The stock delta is applied and validated (no negative stock).
 * 3. The transaksi record is created.
 * 4. Everything commits or rolls back together.
 *
 * Returns the updated barang so Socket.io can broadcast the new stock.
 */
export async function createTransaksiWithStok(data: {
  idBarang: string;
  idUser: string;
  tipeTransaksi: TipeTransaksi;
  jumlah: number;
  tanggal?: Date;
}) {
  if (data.jumlah <= 0) throw new AppError("Jumlah harus lebih dari 0", 400);

  const delta = data.tipeTransaksi === "masuk" ? data.jumlah : -data.jumlah;

  try {
    const { transaksi, barang } = await prisma.$transaction(async (tx) => {
      // Lock + update stock atomically
      const updatedBarang = await adjustStok(tx, data.idBarang, delta);

      // Record the transaction
      const newTransaksi = await createTransaksi(tx, data);

      return { transaksi: newTransaksi, barang: updatedBarang };
    });

    return { transaksi, barang };
  } catch (error: unknown) {
    if (error instanceof AppError) {
      throw error;
    }

    if (error instanceof Error && error.message.includes("Stok tidak cukup")) {
      throw new AppError(error.message, 400);
    }

    if (error instanceof Error && error.message.includes("Barang not found")) {
      throw new AppError("Barang tidak ditemukan", 404);
    }

    throw new AppError("Gagal memproses transaksi", 500);
  }
}

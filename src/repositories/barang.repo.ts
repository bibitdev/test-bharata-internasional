// src/repositories/barang.repo.ts
// Raw database operations for the Barang model.

import { prisma } from "@/lib/prisma";
import { Prisma } from "@prisma/client";
import { AppError } from "@/utils/error";

export async function findAllBarang() {
  return prisma.barang.findMany({ orderBy: { createdAt: "desc" } });
}

export async function findBarangById(id: string) {
  return prisma.barang.findUnique({ where: { id } });
}

export async function findBarangByKode(kode: string) {
  return prisma.barang.findUnique({ where: { kode } });
}

export async function createBarang(data: {
  nama: string;
  kode: string;
  stok: number;
  lokasiRak: string;
}) {
  return prisma.barang.create({ data });
}

export async function updateBarang(
  id: string,
  data: Partial<{ nama: string; kode: string; stok: number; lokasiRak: string }>
) {
  return prisma.barang.update({ where: { id }, data });
}

export async function deleteBarang(id: string) {
  return prisma.barang.delete({ where: { id } });
}

/**
 * Atomically adjusts the stock by `delta` (positive = masuk, negative = keluar).
 * Executed inside a Prisma transaction to prevent race conditions.
 * Uses a raw query with SELECT FOR UPDATE to lock the row.
 */
export async function adjustStok(
  tx: Prisma.TransactionClient,
  id: string,
  delta: number
) {
  // Lock the row and read current stock in one atomic operation
  const result = await tx.$queryRaw<{ stok: number }[]>`
    SELECT stok FROM "Barang" WHERE id = ${id} FOR UPDATE
  `;

  if (!result.length) throw new AppError("Barang tidak ditemukan", 404);

  const currentStok = result[0].stok;
  const newStok = currentStok + delta;

  if (newStok < 0) {
    throw new AppError(`Stok tidak cukup. Stok saat ini: ${currentStok}`, 400);
  }

  return tx.barang.update({
    where: { id },
    data: { stok: newStok },
  });
}

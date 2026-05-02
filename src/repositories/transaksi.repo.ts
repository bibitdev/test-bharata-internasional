// src/repositories/transaksi.repo.ts
// Raw database operations for the Transaksi model.
// The critical stock mutation is handled via adjustStok in the Barang repo
// and called from transaksi.service inside a Prisma transaction.

import { prisma } from "@/lib/prisma";
import { Prisma, TipeTransaksi } from "@prisma/client";

export async function findAllTransaksi() {
  return prisma.transaksi.findMany({
    orderBy: { tanggal: "desc" },
    include: {
      barang: { select: { id: true, nama: true, kode: true } },
      user: { select: { id: true, name: true } },
    },
  });
}

export async function findTransaksiById(id: string) {
  return prisma.transaksi.findUnique({
    where: { id },
    include: {
      barang: { select: { id: true, nama: true, kode: true } },
      user: { select: { id: true, name: true } },
    },
  });
}

/**
 * Creates a new Transaksi record inside an existing Prisma transaction.
 * The caller is responsible for wrapping this in prisma.$transaction.
 */
export async function createTransaksi(
  tx: Prisma.TransactionClient,
  data: {
    idBarang: string;
    idUser: string;
    tipeTransaksi: TipeTransaksi;
    jumlah: number;
    tanggal?: Date;
  }
) {
  return tx.transaksi.create({ data });
}

// src/services/barang.service.ts
// Business logic for inventory (barang) management.

import * as barangRepo from "@/repositories/barang.repo";
import { AppError } from "@/utils/error";

export async function getAllBarang() {
  return barangRepo.findAllBarang();
}

export async function getBarangById(id: string) {
  const item = await barangRepo.findBarangById(id);
  if (!item) throw new AppError("Barang tidak ditemukan", 404);
  return item;
}

export async function createBarang(data: {
  nama: string;
  kode: string;
  stok: number;
  lokasiRak: string;
}) {
  const existing = await barangRepo.findBarangByKode(data.kode);
  if (existing) throw new AppError("Kode barang sudah digunakan", 409);

  if (data.stok < 0) throw new AppError("Stok tidak boleh negatif", 400);

  return barangRepo.createBarang(data);
}

export async function updateBarang(
  id: string,
  data: Partial<{ nama: string; kode: string; stok: number; lokasiRak: string }>
) {
  const item = await barangRepo.findBarangById(id);
  if (!item) throw new AppError("Barang tidak ditemukan", 404);

  // If kode is being changed, check uniqueness
  if (data.kode && data.kode !== item.kode) {
    const existing = await barangRepo.findBarangByKode(data.kode);
    if (existing) throw new AppError("Kode barang sudah digunakan", 409);
  }

  if (data.stok !== undefined && data.stok < 0) {
    throw new AppError("Stok tidak boleh negatif", 400);
  }

  return barangRepo.updateBarang(id, data);
}

export async function deleteBarang(id: string) {
  const item = await barangRepo.findBarangById(id);
  if (!item) throw new AppError("Barang tidak ditemukan", 404);
  return barangRepo.deleteBarang(id);
}

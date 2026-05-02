// src/utils/validation.ts
// Request-body validation helpers for API routes.

import { Role } from "@prisma/client";
import { AppError } from "./error";

type UnknownRecord = Record<string, unknown>;

function assertObject(body: unknown, message: string): asserts body is UnknownRecord {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new AppError(message, 400);
  }
}

function assertString(value: unknown, fieldName: string): string {
  if (typeof value !== "string" || value.trim() === "") {
    throw new AppError(`${fieldName} wajib diisi`, 400);
  }

  return value.trim();
}

function assertNumber(value: unknown, fieldName: string): number {
  const parsed = typeof value === "number" ? value : Number(value);

  if (!Number.isFinite(parsed)) {
    throw new AppError(`${fieldName} harus berupa angka`, 400);
  }

  return parsed;
}

export function validateLoginBody(body: unknown) {
  assertObject(body, "Payload login tidak valid");

  return {
    username: assertString(body.username, "Username"),
    password: assertString(body.password, "Password"),
  };
}

export function validateBarangCreateBody(body: unknown) {
  assertObject(body, "Payload barang tidak valid");

  const stok = assertNumber(body.stok, "Stok");
  if (stok < 0) {
    throw new AppError("Stok tidak boleh negatif", 400);
  }

  return {
    nama: assertString(body.nama, "Nama barang"),
    kode: assertString(body.kode, "Kode barang"),
    stok,
    lokasiRak: assertString(body.lokasiRak, "Lokasi rak"),
  };
}

export function validateBarangUpdateBody(body: unknown) {
  assertObject(body, "Payload update barang tidak valid");

  const payload: {
    nama?: string;
    kode?: string;
    stok?: number;
    lokasiRak?: string;
  } = {};

  if (body.nama !== undefined) payload.nama = assertString(body.nama, "Nama barang");
  if (body.kode !== undefined) payload.kode = assertString(body.kode, "Kode barang");
  if (body.stok !== undefined) {
    const stok = assertNumber(body.stok, "Stok");
    if (stok < 0) {
      throw new AppError("Stok tidak boleh negatif", 400);
    }
    payload.stok = stok;
  }
  if (body.lokasiRak !== undefined) payload.lokasiRak = assertString(body.lokasiRak, "Lokasi rak");

  if (Object.keys(payload).length === 0) {
    throw new AppError("Minimal satu field harus diisi", 400);
  }

  return payload;
}

export function validateTransaksiCreateBody(body: unknown) {
  assertObject(body, "Payload transaksi tidak valid");

  const tipeTransaksi = assertString(body.tipeTransaksi, "Tipe transaksi");
  if (tipeTransaksi !== "masuk" && tipeTransaksi !== "keluar") {
    throw new AppError("tipeTransaksi harus 'masuk' atau 'keluar'", 400);
  }

  const jumlah = assertNumber(body.jumlah, "Jumlah");
  if (jumlah <= 0) {
    throw new AppError("Jumlah harus lebih dari 0", 400);
  }

  const idBarang = assertString(body.idBarang, "idBarang");
  const tanggal = body.tanggal !== undefined ? new Date(String(body.tanggal)) : undefined;

  if (tanggal && Number.isNaN(tanggal.getTime())) {
    throw new AppError("Tanggal tidak valid", 400);
  }

  return {
    idBarang,
    tipeTransaksi: tipeTransaksi as "masuk" | "keluar",
    jumlah,
    tanggal,
  };
}

export function validateUserCreateBody(body: unknown) {
  assertObject(body, "Payload user tidak valid");

  const role = body.role;
  if (role !== undefined && role !== Role.admin && role !== Role.operator) {
    throw new AppError("Role harus 'admin' atau 'operator'", 400);
  }

  return {
    name: assertString(body.name, "Name"),
    username: assertString(body.username, "Username"),
    password: assertString(body.password, "Password"),
    role: role as Role | undefined,
  };
}

export function validateUserUpdateBody(body: unknown) {
  assertObject(body, "Payload update user tidak valid");

  const payload: {
    name?: string;
    username?: string;
    password?: string;
    role?: Role;
  } = {};

  if (body.name !== undefined) payload.name = assertString(body.name, "Name");
  if (body.username !== undefined) payload.username = assertString(body.username, "Username");
  if (body.password !== undefined) payload.password = assertString(body.password, "Password");
  if (body.role !== undefined) {
    if (body.role !== Role.admin && body.role !== Role.operator) {
      throw new AppError("Role harus 'admin' atau 'operator'", 400);
    }
    payload.role = body.role;
  }

  if (Object.keys(payload).length === 0) {
    throw new AppError("Minimal satu field harus diisi", 400);
  }

  return payload;
}
"use client";

import { useState, type FormEvent } from "react";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import type { Barang } from "@/hooks/useBarang";

export interface BarangFormValues {
  nama: string;
  kode: string;
  stok: number;
  lokasiRak: string;
}

interface BarangFormProps {
  open: boolean;
  mode: "create" | "edit";
  initialValue?: Barang | null;
  onClose: () => void;
  onSubmit: (value: BarangFormValues) => Promise<void> | void;
  submitting?: boolean;
  error?: string;
}

const emptyForm: BarangFormValues = {
  nama: "",
  kode: "",
  stok: 0,
  lokasiRak: "",
};

export default function BarangForm({
  open,
  mode,
  initialValue,
  onClose,
  onSubmit,
  submitting = false,
  error,
}: BarangFormProps) {
  const [form, setForm] = useState<BarangFormValues>(() => {
    if (initialValue) {
      return {
        nama: initialValue.nama,
        kode: initialValue.kode,
        stok: initialValue.stok,
        lokasiRak: initialValue.lokasiRak,
      };
    }

    return emptyForm;
  });

  if (!open) return null;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void onSubmit(form);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-700 bg-[#1a1d27] shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-700/50 px-6 py-4">
          <h2 className="text-base font-semibold text-white">
            {mode === "create" ? "Tambah Barang Baru" : "Edit Barang"}
          </h2>
          <Button id="close-modal-barang" variant="ghost" size="sm" onClick={onClose} aria-label="Tutup modal">
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </Button>
        </div>

        <form id="form-barang" onSubmit={handleSubmit} className="space-y-4 p-6">
          <Input
            id="barang-nama"
            label="Nama Barang"
            value={form.nama}
            onChange={(event) => setForm((current) => ({ ...current, nama: event.target.value }))}
            placeholder="Contoh: Keyboard Mechanical"
            required
          />

          <Input
            id="barang-kode"
            label="Kode Barang"
            value={form.kode}
            onChange={(event) => setForm((current) => ({ ...current, kode: event.target.value }))}
            placeholder="Contoh: KB-001"
            required
          />

          <Input
            id="barang-lokasiRak"
            label="Lokasi Rak"
            value={form.lokasiRak}
            onChange={(event) => setForm((current) => ({ ...current, lokasiRak: event.target.value }))}
            placeholder="Contoh: Rak A-12"
            required
          />

          <Input
            id="barang-stok"
            label="Stok Awal"
            type="number"
            min={0}
            value={form.stok}
            onChange={(event) => setForm((current) => ({ ...current, stok: Number(event.target.value) }))}
            required
            hint="Stok tidak boleh negatif"
          />

          {error ? (
            <p className="rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2 text-sm text-red-300">{error}</p>
          ) : null}

          <div className="flex gap-3 pt-2">
            <Button type="button" variant="secondary" fullWidth onClick={onClose}>
              Batal
            </Button>
            <Button id="submit-barang" type="submit" fullWidth isLoading={submitting}>
              {mode === "create" ? "Tambah Barang" : "Simpan Perubahan"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

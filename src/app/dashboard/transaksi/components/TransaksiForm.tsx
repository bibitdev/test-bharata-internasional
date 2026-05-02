"use client";

import { useState, type FormEvent } from "react";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";

interface BarangOption {
  id: string;
  nama: string;
  kode: string;
  stok: number;
}

export interface TransaksiFormValues {
  idBarang: string;
  tipeTransaksi: "masuk" | "keluar";
  jumlah: number;
}

interface TransaksiFormProps {
  open: boolean;
  barangList: BarangOption[];
  onClose: () => void;
  onSubmit: (value: TransaksiFormValues) => Promise<void> | void;
  submitting?: boolean;
  error?: string;
}

const emptyForm: TransaksiFormValues = {
  idBarang: "",
  tipeTransaksi: "masuk",
  jumlah: 1,
};

export default function TransaksiForm({
  open,
  barangList,
  onClose,
  onSubmit,
  submitting = false,
  error,
}: TransaksiFormProps) {
  const [form, setForm] = useState<TransaksiFormValues>(emptyForm);

  if (!open) return null;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void onSubmit(form);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-700 bg-[#1a1d27] shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-700/50 px-6 py-4">
          <h2 className="text-base font-semibold text-white">Tambah Transaksi</h2>
          <Button id="close-modal-transaksi" variant="ghost" size="sm" onClick={onClose} aria-label="Tutup modal">
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </Button>
        </div>

        <form id="form-transaksi" onSubmit={handleSubmit} className="space-y-4 p-6">
          <div>
            <label htmlFor="transaksi-barang" className="mb-1.5 block text-sm font-medium text-slate-300">
              Barang
            </label>
            <select
              id="transaksi-barang"
              value={form.idBarang}
              onChange={(event) => setForm((current) => ({ ...current, idBarang: event.target.value }))}
              required
              className="w-full rounded-xl border border-slate-700 bg-slate-950/40 px-4 py-3 text-sm text-white transition-all duration-200 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/40"
            >
              <option value="">-- Pilih Barang --</option>
              {barangList.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.nama} [{item.kode}] - Stok: {item.stok}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-300">Tipe Transaksi</label>
            <div className="grid grid-cols-2 gap-3">
              {(["masuk", "keluar"] as const).map((type) => {
                const active = form.tipeTransaksi === type;

                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setForm((current) => ({ ...current, tipeTransaksi: type }))}
                    className={`rounded-xl border px-4 py-3 text-sm font-medium transition-all ${
                      active
                        ? type === "masuk"
                          ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                          : "border-red-500/40 bg-red-500/15 text-red-300"
                        : "border-slate-700 bg-slate-950/40 text-slate-300 hover:border-slate-500"
                    }`}
                  >
                    {type === "masuk" ? "↑ Masuk" : "↓ Keluar"}
                  </button>
                );
              })}
            </div>
          </div>

          <Input
            id="transaksi-jumlah"
            label="Jumlah"
            type="number"
            min={1}
            value={form.jumlah}
            onChange={(event) => setForm((current) => ({ ...current, jumlah: Number(event.target.value) }))}
            required
            hint="Jumlah harus lebih dari 0"
          />

          {error ? (
            <p className="rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2 text-sm text-red-300">{error}</p>
          ) : null}

          <div className="flex gap-3 pt-2">
            <Button type="button" variant="secondary" fullWidth onClick={onClose}>
              Batal
            </Button>
            <Button id="submit-transaksi" type="submit" fullWidth isLoading={submitting}>
              Simpan Transaksi
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

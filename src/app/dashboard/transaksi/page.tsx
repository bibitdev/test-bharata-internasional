"use client";
// src/app/dashboard/transaksi/page.tsx
// Transaction log page with a form to record masuk/keluar stock movements.
// Emits stock update to Socket.io after each successful transaction.

import { useState, useEffect, useCallback } from "react";
import axios from "axios";
import Button from "@/components/ui/Button";
import { useSocket } from "@/hooks/useSocket";
import TransaksiForm, { TransaksiFormValues } from "./components/TransaksiForm";

interface Transaksi {
  id: string;
  tipeTransaksi: "masuk" | "keluar";
  jumlah: number;
  tanggal: string;
  barang: { id: string; nama: string; kode: string };
  user: { id: string; name: string };
}

interface Barang {
  id: string;
  nama: string;
  kode: string;
  stok: number;
}

function authHeaders() {
  const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
  return { Authorization: `Bearer ${token}` };
}

export default function TransaksiPage() {
  const [transaksi, setTransaksi] = useState<Transaksi[]>([]);
  const [barangList, setBarangList] = useState<Barang[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const [tRes, bRes] = await Promise.all([
        axios.get("/api/transaksi", { headers: authHeaders() }),
        axios.get("/api/barang", { headers: authHeaders() }),
      ]);
      setTransaksi(tRes.data.data || []);
      setBarangList(bRes.data.data || []);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(fetchAll);
  }, [fetchAll]);

  useSocket({
    onStokUpdate: (payload) => {
      setBarangList((current) =>
        current.map((item) => (item.id === payload.id ? { ...item, stok: payload.stok } : item))
      );
    },
  });

  async function handleSubmit(form: TransaksiFormValues) {
    setFormError("");
    setSubmitting(true);
    try {
      const { data } = await axios.post(
        "/api/transaksi",
        form,
        { headers: authHeaders() }
      );
      const { transaksi: newT, barang: updatedBarang } = data.data;
      const selectedBarang = barangList.find((item) => item.id === form.idBarang);
      const storedUser = JSON.parse(localStorage.getItem("user") || "{}");

      if (selectedBarang) {
        setTransaksi((current) => [
          {
            ...newT,
            barang: {
              id: selectedBarang.id,
              nama: selectedBarang.nama,
              kode: selectedBarang.kode,
            },
            user: {
              id: storedUser.id || "unknown",
              name: storedUser.name || storedUser.username || "Operator",
            },
          },
          ...current,
        ]);
      }

      setBarangList((current) =>
        current.map((item) => (item.id === updatedBarang.id ? { ...item, stok: updatedBarang.stok } : item))
      );
      setShowModal(false);
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setFormError(err.response?.data?.message || "Gagal membuat transaksi");
      } else {
        setFormError(err instanceof Error ? err.message : "Gagal membuat transaksi");
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Manajemen Transaksi</h1>
          <p className="text-slate-400 text-sm mt-1">{transaksi.length} transaksi tercatat</p>
        </div>
        <Button
          id="btn-tambah-transaksi"
          onClick={() => {
            setFormError("");
            setShowModal(true);
          }}
          className="bg-gradient-to-r from-emerald-600 to-teal-600 shadow-lg shadow-emerald-500/25 hover:-translate-y-0.5"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Tambah Transaksi
        </Button>
      </div>

      {/* Table */}
      <div className="bg-[#1a1d27] border border-slate-700/50 rounded-2xl overflow-hidden shadow-lg">
        {loading ? (
          <div className="py-20 text-center text-slate-500">
            <div className="inline-block w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin mb-3" />
            <p>Memuat data...</p>
          </div>
        ) : transaksi.length === 0 ? (
          <div className="py-16 text-center text-slate-500">
            <svg className="w-12 h-12 mx-auto mb-3 opacity-30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
            </svg>
            <p className="font-medium">Belum ada transaksi</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-700/50">
                  <th className="text-left px-6 py-3.5 text-xs font-semibold text-slate-400 uppercase tracking-wider">Tanggal</th>
                  <th className="text-left px-6 py-3.5 text-xs font-semibold text-slate-400 uppercase tracking-wider">Barang</th>
                  <th className="text-left px-6 py-3.5 text-xs font-semibold text-slate-400 uppercase tracking-wider">Operator</th>
                  <th className="text-center px-6 py-3.5 text-xs font-semibold text-slate-400 uppercase tracking-wider">Tipe</th>
                  <th className="text-right px-6 py-3.5 text-xs font-semibold text-slate-400 uppercase tracking-wider">Jumlah</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700/30">
                {transaksi.map((t) => (
                  <tr key={t.id} className="hover:bg-slate-700/20 transition-colors">
                    <td className="px-6 py-4 text-slate-400 text-xs whitespace-nowrap">
                      {new Date(t.tanggal).toLocaleString("id-ID", {
                        day: "2-digit", month: "short", year: "numeric",
                        hour: "2-digit", minute: "2-digit",
                      })}
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-white font-medium">{t.barang.nama}</p>
                      <p className="text-slate-500 text-xs font-mono">{t.barang.kode}</p>
                    </td>
                    <td className="px-6 py-4 text-slate-400">{t.user.name}</td>
                    <td className="px-6 py-4 text-center">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold ${
                        t.tipeTransaksi === "masuk"
                          ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/25"
                          : "bg-red-500/15 text-red-400 border border-red-500/25"
                      }`}>
                        {t.tipeTransaksi === "masuk" ? "↑ Masuk" : "↓ Keluar"}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <span className={`font-bold ${t.tipeTransaksi === "masuk" ? "text-emerald-400" : "text-red-400"}`}>
                        {t.tipeTransaksi === "masuk" ? "+" : "-"}{t.jumlah}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showModal ? (
        <TransaksiForm
          open={showModal}
          barangList={barangList}
          onClose={() => setShowModal(false)}
          onSubmit={handleSubmit}
          submitting={submitting}
          error={formError}
        />
      ) : null}
    </div>
  );
}

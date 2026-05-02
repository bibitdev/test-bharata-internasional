"use client";

import Button from "@/components/ui/Button";
import type { Barang } from "@/hooks/useBarang";

interface BarangTableProps {
  barang: Barang[];
  loading: boolean;
  error: string | null;
  isAdmin: boolean;
  onEdit: (item: Barang) => void;
  onDelete: (item: Barang) => void;
}

export default function BarangTable({
  barang,
  loading,
  error,
  isAdmin,
  onEdit,
  onDelete,
}: BarangTableProps) {
  if (loading) {
    return (
      <div className="rounded-2xl border border-slate-700/50 bg-[#1a1d27] py-20 text-center shadow-lg">
        <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-2 border-blue-500 border-t-transparent" />
        <p className="text-slate-400">Memuat data barang...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-red-500/20 bg-red-500/10 py-16 text-center text-red-300">
        <p className="font-medium">Gagal memuat barang</p>
        <p className="mt-1 text-sm text-red-200/80">{error}</p>
      </div>
    );
  }

  if (barang.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-700/50 bg-[#1a1d27] py-16 text-center shadow-lg">
        <svg className="mx-auto mb-3 h-12 w-12 opacity-30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
        </svg>
        <p className="font-medium text-white">Belum ada barang</p>
        <p className="mt-1 text-sm text-slate-500">Tambahkan barang pertama untuk memulai inventory.</p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-700/50 bg-[#1a1d27] shadow-lg">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-700/50">
              <th className="px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">Nama</th>
              <th className="px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">Kode</th>
              <th className="px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">Lokasi Rak</th>
              <th className="px-6 py-3.5 text-right text-xs font-semibold uppercase tracking-wider text-slate-400">Stok</th>
              {isAdmin ? <th className="px-6 py-3.5 text-right text-xs font-semibold uppercase tracking-wider text-slate-400">Aksi</th> : null}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-700/30">
            {barang.map((item) => {
              const isLow = item.stok < 10;

              return (
                <tr
                  key={item.id}
                  className={`transition-colors ${isLow ? "bg-red-500/5 hover:bg-red-500/10" : "hover:bg-slate-700/20"}`}
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <span className={`font-medium ${isLow ? "text-red-300" : "text-white"}`}>{item.nama}</span>
                      {isLow ? (
                        <span className="rounded-md border border-red-500/30 bg-red-500/20 px-1.5 py-0.5 text-xs text-red-300">Rendah</span>
                      ) : null}
                    </div>
                  </td>
                  <td className="px-6 py-4 font-mono text-xs text-slate-400">{item.kode}</td>
                  <td className="px-6 py-4 text-slate-400">{item.lokasiRak}</td>
                  <td className="px-6 py-4 text-right">
                    <span className={`font-bold ${item.stok === 0 ? "text-red-500" : isLow ? "text-orange-400" : "text-emerald-400"}`}>
                      {item.stok}
                    </span>
                  </td>
                  {isAdmin ? (
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          id={`edit-barang-${item.id}`}
                          variant="secondary"
                          size="sm"
                          onClick={() => onEdit(item)}
                          className="border-blue-500/20 text-blue-300 hover:bg-blue-500/10"
                        >
                          Edit
                        </Button>
                        <Button
                          id={`delete-barang-${item.id}`}
                          variant="danger"
                          size="sm"
                          onClick={() => onDelete(item)}
                        >
                          Hapus
                        </Button>
                      </div>
                    </td>
                  ) : null}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
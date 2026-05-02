"use client";
// src/app/dashboard/page.tsx
// Dashboard overview page — shows summary stats cards.

import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useSocket } from "@/hooks/useSocket";

interface Stats {
  totalBarang: number;
  stokRendah: number;
  totalTransaksi: number;
  totalUsers: number;
}

interface Barang {
  id: string;
  nama: string;
  kode: string;
  stok: number;
  lokasiRak: string;
}

function authHeaders() {
  const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
  return { Authorization: `Bearer ${token}` };
}

function getUserRole() {
  if (typeof window === "undefined") return null;

  try {
    return JSON.parse(localStorage.getItem("user") || "{}").role as string | undefined;
  } catch {
    return null;
  }
}

export default function DashboardPage() {
  const [stats, setStats] = useState<Stats>({ totalBarang: 0, stokRendah: 0, totalTransaksi: 0, totalUsers: 0 });
  const [barangList, setBarangList] = useState<Barang[]>([]);
  const [loading, setLoading] = useState(true);

  async function fetchData() {
    try {
      const isAdmin = getUserRole() === "admin";
      const requests = [
        axios.get("/api/barang", { headers: authHeaders() }),
        axios.get("/api/transaksi", { headers: authHeaders() }),
      ];

      if (isAdmin) {
        requests.push(axios.get("/api/users", { headers: authHeaders() }));
      }

      const [barangRes, transaksiRes, usersRes] = await Promise.all(requests);

      const barangList: Barang[] = barangRes.data.data || [];
      const transaksiList = transaksiRes.data.data || [];
      const low = barangList.filter((b) => b.stok < 10);

      setStats({
        totalBarang: barangList.length,
        stokRendah: low.length,
        totalTransaksi: transaksiList.length,
        totalUsers: usersRes ? (usersRes.data.data || []).length : 0,
      });
      setBarangList(barangList);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void Promise.resolve().then(fetchData);
  }, []);

  useSocket({
    onStokUpdate: (data) => {
      setBarangList((current) => {
        const nextBarangList = current.map((item) =>
          item.id === data.id ? { ...item, stok: data.stok } : item
        );

        setStats((currentStats) => ({
          ...currentStats,
          stokRendah: nextBarangList.filter((item) => item.stok < 10).length,
        }));

        return nextBarangList;
      });
    },
  });

  const lowStock = useMemo(() => barangList.filter((item) => item.stok < 10), [barangList]);

  const statCards = [
    {
      label: "Total Barang",
      value: stats.totalBarang,
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
        </svg>
      ),
      color: "from-blue-500 to-indigo-600",
      glow: "shadow-blue-500/25",
      bg: "bg-blue-500/10",
      text: "text-blue-400",
    },
    {
      label: "Stok Rendah",
      value: stats.stokRendah,
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
      ),
      color: "from-red-500 to-rose-600",
      glow: "shadow-red-500/25",
      bg: "bg-red-500/10",
      text: "text-red-400",
    },
    {
      label: "Total Transaksi",
      value: stats.totalTransaksi,
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
        </svg>
      ),
      color: "from-emerald-500 to-teal-600",
      glow: "shadow-emerald-500/25",
      bg: "bg-emerald-500/10",
      text: "text-emerald-400",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white">Dashboard Overview</h1>
        <p className="text-slate-400 text-sm mt-1">Monitor stok dan transaksi secara real-time</p>
      </div>

      {/* Stat cards */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-32 rounded-2xl bg-slate-800/50 animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          {statCards.map((card) => (
            <div
              key={card.label}
              className={`relative overflow-hidden bg-[#1a1d27] border border-slate-700/50 rounded-2xl p-6 shadow-lg ${card.glow}`}
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-slate-400 font-medium">{card.label}</p>
                  <p className="text-4xl font-bold text-white mt-2">{card.value}</p>
                </div>
                <div className={`p-3 rounded-xl ${card.bg} ${card.text}`}>
                  {card.icon}
                </div>
              </div>
              <div className={`absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r ${card.color}`} />
            </div>
          ))}
        </div>
      )}

      {/* Low stock table */}
      <div className="bg-[#1a1d27] border border-slate-700/50 rounded-2xl overflow-hidden shadow-lg">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-700/50">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
            <h2 className="text-base font-semibold text-white">Barang Stok Rendah</h2>
            <span className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 px-2 py-0.5 rounded-full">
              &lt; 10 unit
            </span>
          </div>
        </div>

        {lowStock.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-slate-500">
            <svg className="w-12 h-12 mb-3 text-emerald-500/50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p className="font-medium">Semua stok aman!</p>
            <p className="text-sm mt-1">Tidak ada barang dengan stok rendah</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-700/50">
                  <th className="text-left px-6 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">Nama Barang</th>
                  <th className="text-left px-6 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">Kode</th>
                  <th className="text-left px-6 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">Lokasi Rak</th>
                  <th className="text-right px-6 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">Stok</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700/30">
                {lowStock.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-700/20 transition-colors">
                    <td className="px-6 py-4 text-white font-medium">{item.nama}</td>
                    <td className="px-6 py-4 text-slate-400 font-mono text-xs">{item.kode}</td>
                    <td className="px-6 py-4 text-slate-400">{item.lokasiRak}</td>
                    <td className="px-6 py-4 text-right">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold ${
                        item.stok === 0
                          ? "bg-red-900/50 text-red-300 border border-red-500/30"
                          : "bg-orange-900/50 text-orange-300 border border-orange-500/30"
                      }`}>
                        {item.stok === 0 ? "⚠ HABIS" : item.stok}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

"use client";
// src/app/dashboard/barang/page.tsx
// Barang (Inventory) management page — full CRUD table with modal form.
// Low-stock rows are highlighted in red.
// Real-time stock updates via Socket.io.

import { useMemo, useState } from "react";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { useBarang, Barang } from "@/hooks/useBarang";
import { useSocket } from "@/hooks/useSocket";
import BarangTable from "./components/BarangTable";
import BarangForm, { BarangFormValues } from "./components/BarangForm";

function getUserRole() {
  if (typeof window === "undefined") return null;
  try {
    const u = JSON.parse(localStorage.getItem("user") || "{}");
    return u.role as string | undefined;
  } catch {
    return null;
  }
}

export default function BarangPage() {
  const { barang, loading, error, createBarang, updateBarang, deleteBarang, updateStokLocally } = useBarang();
  const [showModal, setShowModal] = useState(false);
  const [editTarget, setEditTarget] = useState<Barang | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [search, setSearch] = useState("");
  const role = getUserRole();
  const isAdmin = role === "admin";

  useSocket({ onStokUpdate: (d) => updateStokLocally(d.id, d.stok) });

  function openCreate() {
    setEditTarget(null);
    setFormError("");
    setShowModal(true);
  }

  function openEdit(item: Barang) {
    setEditTarget(item);
    setFormError("");
    setShowModal(true);
  }

  async function handleSubmit(payload: BarangFormValues) {
    setFormError("");
    setSubmitting(true);
    try {
      if (editTarget) {
        await updateBarang(editTarget.id, payload);
      } else {
        await createBarang(payload);
      }
      setShowModal(false);
    } catch (err: unknown) {
      setFormError(err instanceof Error ? err.message : "Terjadi kesalahan");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(item: Barang) {
    if (!confirm(`Hapus barang "${item.nama}"?`)) return;
    try {
      await deleteBarang(item.id);
    } catch (err: unknown) {
        alert(err instanceof Error ? err.message : "Gagal menghapus");
    }
  }

  const filtered = useMemo(
    () =>
      barang.filter(
        (b) =>
          b.nama.toLowerCase().includes(search.toLowerCase()) ||
          b.kode.toLowerCase().includes(search.toLowerCase()) ||
          b.lokasiRak.toLowerCase().includes(search.toLowerCase())
      ),
    [barang, search]
  );

  const lowStockCount = barang.filter((b) => b.stok < 10).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-white">Manajemen Barang</h1>
          <p className="mt-1 text-sm text-slate-400">
            {barang.length} item terdaftar • {lowStockCount} stok rendah
          </p>
        </div>
        {isAdmin ? (
          <Button
            id="btn-tambah-barang"
            onClick={openCreate}
            className="bg-gradient-to-r from-blue-600 to-indigo-600 shadow-lg shadow-blue-500/25 hover:-translate-y-0.5"
          >
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Tambah Barang
          </Button>
        ) : null}
      </div>

      <Input
        id="search-barang"
        label="Cari Barang"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        placeholder="Cari nama, kode, atau lokasi rak..."
        containerClassName="max-w-xl"
      />

      <BarangTable
        barang={filtered}
        loading={loading}
        error={error}
        isAdmin={isAdmin}
        onEdit={openEdit}
        onDelete={handleDelete}
      />

      {showModal ? (
        <BarangForm
          key={editTarget?.id ?? "create"}
          open={showModal}
          mode={editTarget ? "edit" : "create"}
          initialValue={editTarget}
          onClose={() => setShowModal(false)}
          onSubmit={handleSubmit}
          submitting={submitting}
          error={formError}
        />
      ) : null}
    </div>
  );
}

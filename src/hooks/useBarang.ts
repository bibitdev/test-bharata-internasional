"use client";
// src/hooks/useBarang.ts
// Custom hook that fetches and manages barang state.
// Provides CRUD operations wired to the API routes.

import { useState, useEffect, useCallback } from "react";
import axios from "axios";

export interface Barang {
  id: string;
  nama: string;
  kode: string;
  stok: number;
  lokasiRak: string;
  createdAt: string;
  updatedAt: string;
}

function getToken() {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("token");
}

function authHeaders() {
  return { Authorization: `Bearer ${getToken()}` };
}

export function useBarang() {
  const [barang, setBarang] = useState<Barang[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchBarang = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await axios.get<{ data: Barang[] }>("/api/barang", {
        headers: authHeaders(),
      });
      setBarang(data.data);
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setError(err.response?.data?.message || "Gagal mengambil data barang");
      } else {
        setError("Terjadi kesalahan");
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(fetchBarang);
  }, [fetchBarang]);

  async function createBarang(payload: Omit<Barang, "id" | "createdAt" | "updatedAt">) {
    const { data } = await axios.post<{ data: Barang }>("/api/barang", payload, {
      headers: authHeaders(),
    });
    setBarang((prev) => [data.data, ...prev]);
    return data.data;
  }

  async function updateBarang(
    id: string,
    payload: Partial<Omit<Barang, "id" | "createdAt" | "updatedAt">>
  ) {
    const { data } = await axios.put<{ data: Barang }>(`/api/barang/${id}`, payload, {
      headers: authHeaders(),
    });
    setBarang((prev) => prev.map((b) => (b.id === id ? data.data : b)));
    return data.data;
  }

  async function deleteBarang(id: string) {
    await axios.delete(`/api/barang/${id}`, { headers: authHeaders() });
    setBarang((prev) => prev.filter((b) => b.id !== id));
  }

  /** Called from useSocket to patch stock without a full refetch */
  function updateStokLocally(id: string, stok: number) {
    setBarang((prev) => prev.map((b) => (b.id === id ? { ...b, stok } : b)));
  }

  return { barang, loading, error, fetchBarang, createBarang, updateBarang, deleteBarang, updateStokLocally };
}

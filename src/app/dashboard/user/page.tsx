"use client";
// src/app/dashboard/user/page.tsx
// User Management page — admin-only CRUD for system users.

import { useState, useEffect, useCallback } from "react";
import axios from "axios";

interface User {
  id: string;
  name: string;
  username: string;
  role: "admin" | "operator";
  createdAt: string;
}

type FormData = {
  name: string;
  username: string;
  password: string;
  role: "admin" | "operator";
};

const emptyForm: FormData = { name: "", username: "", password: "", role: "operator" };

function authHeaders() {
  const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
  return { Authorization: `Bearer ${token}` };
}

function getUserRole() {
  if (typeof window === "undefined") return null;
  try {
    return JSON.parse(localStorage.getItem("user") || "{}")?.role as string;
  } catch { return null; }
}

export default function UserPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editTarget, setEditTarget] = useState<User | null>(null);
  const [form, setForm] = useState<FormData>(emptyForm);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const role = getUserRole();

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await axios.get("/api/users", { headers: authHeaders() });
      setUsers(data.data || []);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(fetchUsers);
  }, [fetchUsers]);

  if (role !== "admin") {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-slate-500">
        <svg className="w-16 h-16 mb-4 opacity-30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
        </svg>
        <p className="text-lg font-semibold text-slate-400">Akses Ditolak</p>
        <p className="text-sm mt-1">Hanya admin yang dapat mengakses halaman ini.</p>
      </div>
    );
  }

  function openCreate() {
    setEditTarget(null);
    setForm(emptyForm);
    setFormError("");
    setShowModal(true);
  }

  function openEdit(user: User) {
    setEditTarget(user);
    setForm({ name: user.name, username: user.username, password: "", role: user.role });
    setFormError("");
    setShowModal(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError("");
    setSubmitting(true);
    try {
      const payload = { ...form };
      if (editTarget && !payload.password) delete (payload as Partial<FormData>).password;

      if (editTarget) {
        const { data } = await axios.put(`/api/users/${editTarget.id}`, payload, { headers: authHeaders() });
        setUsers((prev) => prev.map((u) => (u.id === editTarget.id ? { ...u, ...data.data } : u)));
      } else {
        const { data } = await axios.post("/api/users", payload, { headers: authHeaders() });
        setUsers((prev) => [data.data, ...prev]);
      }
      setShowModal(false);
    } catch (err: unknown) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const axErr = err as any;
      setFormError(axErr?.response?.data?.message || "Terjadi kesalahan");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(user: User) {
    if (!confirm(`Hapus user "${user.name}"?`)) return;
    try {
      await axios.delete(`/api/users/${user.id}`, { headers: authHeaders() });
      setUsers((prev) => prev.filter((u) => u.id !== user.id));
    } catch (err: unknown) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      alert((err as any)?.response?.data?.message || "Gagal menghapus user");
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Manajemen User</h1>
          <p className="text-slate-400 text-sm mt-1">{users.length} user terdaftar</p>
        </div>
        <button
          id="btn-tambah-user"
          onClick={openCreate}
          className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 text-white font-semibold rounded-xl transition-all duration-200 shadow-lg shadow-violet-500/25 hover:-translate-y-0.5 text-sm"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Tambah User
        </button>
      </div>

      <div className="bg-[#1a1d27] border border-slate-700/50 rounded-2xl overflow-hidden shadow-lg">
        {loading ? (
          <div className="py-20 text-center text-slate-500">
            <div className="inline-block w-8 h-8 border-2 border-violet-500 border-t-transparent rounded-full animate-spin mb-3" />
            <p>Memuat data...</p>
          </div>
        ) : users.length === 0 ? (
          <div className="py-16 text-center text-slate-500">Belum ada user</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-700/50">
                  <th className="text-left px-6 py-3.5 text-xs font-semibold text-slate-400 uppercase tracking-wider">Nama</th>
                  <th className="text-left px-6 py-3.5 text-xs font-semibold text-slate-400 uppercase tracking-wider">Username</th>
                  <th className="text-left px-6 py-3.5 text-xs font-semibold text-slate-400 uppercase tracking-wider">Role</th>
                  <th className="text-left px-6 py-3.5 text-xs font-semibold text-slate-400 uppercase tracking-wider">Bergabung</th>
                  <th className="text-right px-6 py-3.5 text-xs font-semibold text-slate-400 uppercase tracking-wider">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700/30">
                {users.map((user) => (
                  <tr key={user.id} className="hover:bg-slate-700/20 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                          {user.name.charAt(0).toUpperCase()}
                        </div>
                        <span className="text-white font-medium">{user.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 font-mono text-slate-400 text-xs">{user.username}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex px-2.5 py-1 rounded-lg text-xs font-semibold ${
                        user.role === "admin"
                          ? "bg-violet-500/15 text-violet-400 border border-violet-500/25"
                          : "bg-slate-500/15 text-slate-400 border border-slate-500/25"
                      }`}>
                        {user.role}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-400 text-xs">
                      {new Date(user.createdAt).toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" })}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          id={`edit-user-${user.id}`}
                          onClick={() => openEdit(user)}
                          className="px-3 py-1.5 text-xs font-medium rounded-lg bg-violet-500/10 text-violet-400 border border-violet-500/20 hover:bg-violet-500/20 transition-colors"
                        >
                          Edit
                        </button>
                        <button
                          id={`delete-user-${user.id}`}
                          onClick={() => handleDelete(user)}
                          className="px-3 py-1.5 text-xs font-medium rounded-lg bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20 transition-colors"
                        >
                          Hapus
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-md bg-[#1a1d27] border border-slate-700 rounded-2xl shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-700/50">
              <h2 className="text-base font-semibold text-white">
                {editTarget ? "Edit User" : "Tambah User Baru"}
              </h2>
              <button id="close-modal-user" onClick={() => setShowModal(false)} className="text-slate-400 hover:text-white">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <form id="form-user" onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label htmlFor="user-name" className="block text-xs font-medium text-slate-400 mb-1.5">Nama Lengkap</label>
                <input id="user-name" type="text" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} required className="w-full px-4 py-2.5 bg-[#0f1117] border border-slate-700 rounded-xl text-sm text-white focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all" />
              </div>
              <div>
                <label htmlFor="user-username" className="block text-xs font-medium text-slate-400 mb-1.5">Username</label>
                <input id="user-username" type="text" value={form.username} onChange={(e) => setForm((f) => ({ ...f, username: e.target.value }))} required className="w-full px-4 py-2.5 bg-[#0f1117] border border-slate-700 rounded-xl text-sm text-white focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all" />
              </div>
              <div>
                <label htmlFor="user-password" className="block text-xs font-medium text-slate-400 mb-1.5">
                  Password {editTarget && <span className="text-slate-500">(kosongkan jika tidak diubah)</span>}
                </label>
                <input id="user-password" type="password" value={form.password} onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))} required={!editTarget} className="w-full px-4 py-2.5 bg-[#0f1117] border border-slate-700 rounded-xl text-sm text-white focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all" />
              </div>
              <div>
                <label htmlFor="user-role" className="block text-xs font-medium text-slate-400 mb-1.5">Role</label>
                <select id="user-role" value={form.role} onChange={(e) => setForm((f) => ({ ...f, role: e.target.value as "admin" | "operator" }))} className="w-full px-4 py-2.5 bg-[#0f1117] border border-slate-700 rounded-xl text-sm text-white focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all">
                  <option value="operator">Operator</option>
                  <option value="admin">Admin</option>
                </select>
              </div>

              {formError && (
                <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">{formError}</p>
              )}

              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 py-2.5 border border-slate-600 text-slate-400 hover:text-white rounded-xl text-sm font-medium transition-all">Batal</button>
                <button id="submit-user" type="submit" disabled={submitting} className="flex-1 py-2.5 bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 disabled:opacity-50 text-white text-sm font-semibold rounded-xl transition-all shadow-lg shadow-violet-500/20">
                  {submitting ? "Menyimpan..." : editTarget ? "Simpan Perubahan" : "Tambah User"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

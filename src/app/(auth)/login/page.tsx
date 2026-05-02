"use client";
// src/app/(auth)/login/page.tsx
// Login page — authenticates users and stores the issued JWT locally so the
// dashboard middleware can read it from the cookie.

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function resolveLoginError(err: unknown) {
    if (axios.isAxiosError(err)) {
      if (!err.response) {
        return "Tidak dapat terhubung ke server. Periksa koneksi lalu coba lagi.";
      }

      if (err.response.status === 401) {
        return "Username atau password salah.";
      }

      return err.response.data?.message || "Login gagal. Silakan coba lagi.";
    }

    return "Login gagal. Silakan coba lagi.";
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();

    if (loading) return;

    setError("");
    setLoading(true);

    try {
      const { data } = await axios.post("/api/auth/login", { username, password });
      const { token, user } = data.data;

      // Store token for API calls
      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));

      // Also set as cookie so middleware can read it
      document.cookie = `token=${token}; path=/; max-age=${8 * 60 * 60}`;

      router.replace("/dashboard");
      router.refresh();
    } catch (err: unknown) {
      setError(resolveLoginError(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#0b1020] px-4 py-10 text-white">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(59,130,246,0.18),_transparent_38%),radial-gradient(circle_at_bottom_right,_rgba(15,118,110,0.12),_transparent_30%),linear-gradient(180deg,_#0b1020_0%,_#0f1117_100%)]" />
      <div className="absolute inset-0 opacity-[0.06] [background-image:linear-gradient(rgba(255,255,255,0.6)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.6)_1px,transparent_1px)] [background-size:28px_28px]" />

      <div className="relative mx-auto flex min-h-[calc(100vh-5rem)] w-full max-w-6xl items-center justify-center">
        <div className="grid w-full overflow-hidden rounded-[2rem] border border-white/10 bg-white/5 shadow-[0_30px_100px_rgba(0,0,0,0.45)] backdrop-blur-xl lg:grid-cols-[1.1fr_0.9fr]">
          <div className="hidden flex-col justify-between border-r border-white/10 p-10 lg:flex">
            <div className="inline-flex w-fit items-center gap-3 rounded-full border border-blue-400/20 bg-blue-500/10 px-4 py-2 text-sm text-blue-100">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 shadow-[0_0_16px_rgba(74,222,128,0.8)]" />
              Inventory control, simplified
            </div>

            <div className="space-y-6">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 shadow-lg shadow-blue-500/30">
                <svg className="h-8 w-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                </svg>
              </div>

              <div className="max-w-md space-y-4">
                <h1 className="text-4xl font-semibold tracking-tight text-white">
                  StokDash
                </h1>
                <p className="text-base leading-7 text-slate-300">
                  Kelola barang, transaksi, dan stok dengan alur kerja yang rapi, cepat, dan real-time.
                </p>
              </div>

              <div className="grid gap-3 text-sm text-slate-300 sm:grid-cols-2">
                <div className="rounded-2xl border border-white/10 bg-slate-950/35 p-4">
                  <p className="font-medium text-white">Realtime stock</p>
                  <p className="mt-1 text-slate-400">Perubahan stok langsung tersinkron ke dashboard.</p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-slate-950/35 p-4">
                  <p className="font-medium text-white">Secure access</p>
                  <p className="mt-1 text-slate-400">Login berbasis JWT dengan proteksi middleware.</p>
                </div>
              </div>
            </div>

            <p className="text-xs uppercase tracking-[0.35em] text-slate-500">
              Stok management dashboard
            </p>
          </div>

          <div className="p-6 sm:p-8 lg:p-10">
            <div className="mb-8 flex items-center justify-between gap-4 lg:hidden">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 shadow-lg shadow-blue-500/30">
                  <svg className="h-6 w-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                  </svg>
                </div>
                <div>
                  <p className="text-lg font-semibold text-white">StokDash</p>
                  <p className="text-sm text-slate-400">Stock Management Dashboard</p>
                </div>
              </div>
            </div>

            <div className="mb-8 space-y-2">
              <p className="text-sm font-medium uppercase tracking-[0.3em] text-blue-300/80">Login</p>
              <h2 className="text-3xl font-semibold tracking-tight text-white">Masuk ke akun Anda</h2>
              <p className="text-sm text-slate-400">
                Gunakan kredensial yang valid untuk membuka akses dashboard.
              </p>
            </div>

            <form id="login-form" onSubmit={handleSubmit} className="space-y-5">
              <Input
                id="login-username"
                label="Username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Masukkan username"
                required
                autoComplete="username"
                disabled={loading}
              />

              <Input
                id="login-password"
                label="Password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Masukkan password"
                required
                autoComplete="current-password"
                disabled={loading}
              />

              {error ? (
                <div className="flex items-start gap-3 rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-200">
                  <svg className="mt-0.5 h-4 w-4 shrink-0 text-red-300" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                  <p>{error}</p>
                </div>
              ) : null}

              <Button
                id="login-submit"
                type="submit"
                fullWidth
                isLoading={loading}
              >
                {loading ? "Memproses..." : "Masuk"}
              </Button>
            </form>

            <div className="mt-6 rounded-2xl border border-white/10 bg-slate-950/35 px-4 py-3 text-sm text-slate-400">
              Default akses demo: <span className="font-medium text-slate-200">admin / admin123</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

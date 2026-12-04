"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Lock, ShieldCheck, User } from "lucide-react";

interface AdminLoginFormProps {
  logoUrl?: string | null;
  siteName?: string;
}

export default function AdminLoginForm({ logoUrl, siteName }: AdminLoginFormProps) {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setErrorMsg("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: username.trim(),
          password,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setErrorMsg(json.error || "Gagal masuk ke panel kontrol.");
        return;
      }
      router.refresh();
    } catch {
      setErrorMsg("Koneksi ke server terputus. Silakan coba lagi.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F6F8F7] px-4 py-12">
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-emerald-900/15 bg-white shadow-lg">
        <div className="bg-[#064E3B] px-6 py-7 text-center text-white">
          <div className="mx-auto flex h-14 w-14 items-center justify-center overflow-hidden rounded-xl border border-amber-400/30 bg-[#047857] p-1.5 text-amber-300 shadow-xs">
            {logoUrl ? (
              <img
                src={logoUrl}
                alt={siteName || "Logo Pesantren"}
                className="h-full w-full object-contain"
              />
            ) : (
              <ShieldCheck className="h-7 w-7" />
            )}
          </div>
          <h1 className="mt-4 font-serif text-xl font-bold">
            Panel Pengelola CMS Pesantren
          </h1>
          <p className="mt-1 text-xs text-emerald-100/80">
            {siteName || "Pondok Pesantren Riyadlushorfi Wal Mantiq"} • Babakan Jamanis Parigi
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-6 sm:p-8">
          {errorMsg && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700"
            >
              {errorMsg}
            </div>
          )}

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
              Username Pengelola
            </label>
            <div className="relative mt-1.5">
              <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                required
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Masukkan username"
                className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm text-slate-800 focus:border-[#047857] focus:outline-none focus:ring-2 focus:ring-[#047857]/20"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
              Kata Sandi
            </label>
            <div className="relative mt-1.5">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm text-slate-800 focus:border-[#047857] focus:outline-none focus:ring-2 focus:ring-[#047857]/20"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-[#047857] py-3 text-sm font-bold text-white shadow-xs transition hover:bg-[#064E3B] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Memverifikasi Kredensial..." : "Masuk ke Dashboard CMS"}
          </button>

          <p className="text-center text-[11px] text-slate-400">
            Dilindungi pembatasan percobaan login (maks 5x gagal / 15 menit) &amp; sesi cookie terenkripsi.
          </p>
        </form>
      </div>
    </div>
  );
}


"use client";

import React, { useState } from "react";
import { Edit3, Plus, Shield, Trash2 } from "lucide-react";
import { formatIndonesianDate } from "@/lib/format";

export function UsersManager({
  items,
  currentUserId,
  onMutated,
  onNotify,
  onConfirmDelete,
}: {
  items: Array<{
    id: number;
    name: string;
    username: string;
    role: string;
    isActive: boolean;
    createdAt: string;
  }>;
  currentUserId: number;
  onMutated: () => void;
  onNotify: (msg: string, type?: "success" | "error") => void;
  onConfirmDelete: (label: string, action: () => Promise<void>) => void;
}) {
  const [editingId, setEditingId] = useState<number | null>(null);
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"super_admin" | "editor">("editor");
  const [isActive, setIsActive] = useState(true);
  const [saving, setSaving] = useState(false);

  const reset = () => {
    setEditingId(null);
    setName("");
    setUsername("");
    setPassword("");
    setRole("editor");
    setIsActive(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/users", {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingId,
          name,
          username,
          password,
          role,
          isActive,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        onNotify(json.error || "Gagal menyimpan pengguna.", "error");
        return;
      }
      reset();
      onMutated();
      onNotify("Data pengguna RBAC diperbarui!", "success");
    } catch {
      onNotify("Kesalahan jaringan.", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs"
      >
        <h2 className="font-serif text-lg font-bold text-[#064E3B]">
          {editingId ? "Edit Pengguna CMS" : "Tambah Pengguna CMS (Super Admin / Editor)"}
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600">
              Nama Lengkap
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600">
              Username
            </label>
            <input
              type="text"
              required={!editingId}
              disabled={Boolean(editingId)}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm disabled:bg-slate-100"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600">
              {editingId ? "Password Baru (opsional)" : "Password (min 8 karakter)"}
            </label>
            <input
              type="password"
              required={!editingId}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-slate-600">
              Hak Akses (Role)
            </label>
            <select
              value={role}
              onChange={(e) =>
                setRole(e.target.value === "super_admin" ? "super_admin" : "editor")
              }
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            >
              <option value="editor">Editor (Berita, Agenda, Galeri)</option>
              <option value="super_admin">Super Admin (Akses Penuh)</option>
            </select>
          </div>
        </div>
        <div className="flex items-center justify-between">
          <label className="inline-flex items-center gap-2 text-xs font-bold text-[#064E3B]">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="accent-[#047857]"
            />
            Akun Aktif
          </label>
          <div className="flex gap-2">
            {editingId && (
              <button
                type="button"
                onClick={reset}
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600"
              >
                Batal
              </button>
            )}
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#047857] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#064E3B] disabled:opacity-60"
            >
              <Plus className="h-4 w-4" />
              {saving ? "Menyimpan..." : editingId ? "Update User" : "Buat Akun"}
            </button>
          </div>
        </div>
      </form>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
        <h3 className="font-serif text-lg font-bold text-[#064E3B]">
          Daftar Pengelola Terdaftar
        </h3>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                <th className="py-2.5 pr-3">Nama &amp; Username</th>
                <th className="py-2.5 pr-3">Peran</th>
                <th className="py-2.5 pr-3">Status</th>
                <th className="py-2.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {items.map((u) => (
                <tr key={u.id} className="hover:bg-[#F6F8F7]">
                  <td className="py-2.5 pr-3">
                    <p className="font-semibold text-[#064E3B]">{u.name}</p>
                    <p className="text-xs text-slate-500">@{u.username}</p>
                  </td>
                  <td className="py-2.5 pr-3">
                    <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-2 py-0.5 text-xs font-bold text-[#B45309]">
                      <Shield className="h-3 w-3" />
                      {u.role === "super_admin" ? "Super Admin" : "Editor"}
                    </span>
                  </td>
                  <td className="py-2.5 pr-3">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                        u.isActive
                          ? "bg-emerald-50 text-[#047857]"
                          : "bg-red-50 text-red-600"
                      }`}
                    >
                      {u.isActive ? "Aktif" : "Nonaktif"}
                    </span>
                  </td>
                  <td className="py-2.5 text-right">
                    <div className="inline-flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(u.id);
                          setName(u.name);
                          setUsername(u.username);
                          setPassword("");
                          setRole(u.role === "super_admin" ? "super_admin" : "editor");
                          setIsActive(u.isActive);
                        }}
                        className="rounded-md p-1.5 text-slate-600 hover:bg-emerald-50 hover:text-[#047857]"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      {u.id !== currentUserId && (
                        <button
                          type="button"
                          onClick={() =>
                            onConfirmDelete(`pengguna "${u.username}"`, async () => {
                              const r = await fetch(`/api/admin/users?id=${u.id}`, {
                                method: "DELETE",
                              });
                              if (r.ok) {
                                onMutated();
                                onNotify("Pengguna dihapus.", "success");
                              }
                            })
                          }
                          className="rounded-md p-1.5 text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export function AuditLogsViewer({
  items,
}: {
  items: Array<{
    id: number;
    username: string | null;
    action: string;
    targetTable: string;
    targetId: string;
    details: string;
    ipAddress: string;
    createdAt: string;
  }>;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
      <h2 className="font-serif text-lg font-bold text-[#064E3B]">
        Log Audit Keamanan &amp; Aktivitas Admin
      </h2>
      <p className="mt-1 text-xs text-slate-500">
        Mencatat seluruh riwayat login, perubahan pengaturan, serta mutasi konten oleh pengelola.
      </p>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full text-left text-xs sm:text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
              <th className="py-2.5 pr-3">Waktu</th>
              <th className="py-2.5 pr-3">Pengguna</th>
              <th className="py-2.5 pr-3">Aksi</th>
              <th className="py-2.5 pr-3">Modul</th>
              <th className="py-2.5 pr-3">Keterangan</th>
              <th className="py-2.5">IP</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {items.map((log) => (
              <tr key={log.id} className="hover:bg-[#F6F8F7]">
                <td className="py-2.5 pr-3 text-xs text-slate-500">
                  {formatIndonesianDate(log.createdAt)}
                </td>
                <td className="py-2.5 pr-3 font-semibold text-[#064E3B]">
                  {log.username || "-"}
                </td>
                <td className="py-2.5 pr-3">
                  <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-700">
                    {log.action}
                  </span>
                </td>
                <td className="py-2.5 pr-3 text-xs">{log.targetTable}</td>
                <td className="py-2.5 pr-3 text-xs text-slate-600">{log.details}</td>
                <td className="py-2.5 font-mono text-[11px] text-slate-400">
                  {log.ipAddress}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}


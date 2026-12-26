"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { FileText, Loader2, Save, Trash2, Upload } from "lucide-react";
import { useToast } from "@/components/Providers";
import type { Profile } from "@/types/database";

export default function ProfileForm({
  initialProfile,
}: {
  initialProfile: Profile | null;
}) {
  const router = useRouter();
  const { showToast } = useToast();
  const [saving, setSaving] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [uploadingCv, setUploadingCv] = useState(false);

  const [form, setForm] = useState({
    id: initialProfile?.id ?? 0,
    name: initialProfile?.name ?? "",
    role: initialProfile?.role ?? "",
    description: initialProfile?.description ?? "",
    photo_url: initialProfile?.photo_url ?? "",
    cv_url: initialProfile?.cv_url ?? "",
    is_available: initialProfile?.is_available ?? true,
    years_exp: initialProfile?.years_exp ?? 0,
    projects_done: initialProfile?.projects_done ?? 0,
    clients: initialProfile?.clients ?? 0,
  });

  useEffect(() => {
    if (!initialProfile) return;
    setForm({
      id: initialProfile.id,
      name: initialProfile.name,
      role: initialProfile.role,
      description: initialProfile.description,
      photo_url: initialProfile.photo_url,
      cv_url: initialProfile.cv_url,
      is_available: initialProfile.is_available,
      years_exp: initialProfile.years_exp,
      projects_done: initialProfile.projects_done,
      clients: initialProfile.clients,
    });
  }, [initialProfile]);

  const uploadFile = async (
    file: File,
    field: "photo_url" | "cv_url",
    setBusy: (v: boolean) => void,
  ) => {
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal upload");
      setForm((prev) => ({ ...prev, [field]: data.url }));
      showToast(
        field === "photo_url"
          ? "Foto diunggah. Jangan lupa klik Simpan."
          : "CV diunggah. Jangan lupa klik Simpan.",
      );
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Gagal upload file",
        "error",
      );
    } finally {
      setBusy(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          id: form.id || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal menyimpan");
      showToast("Profil berhasil disimpan.");
      router.refresh();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Gagal menyimpan profil",
        "error",
      );
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    "w-full px-4 py-3 rounded-2xl bg-white/65 dark:bg-white/5 border border-white/80 dark:border-white/15 focus:outline-none focus:ring-2 focus:ring-[#0066FF] dark:focus:ring-[#2E8CFF] text-sm text-[#0A1F44] dark:text-white";

  return (
    <form onSubmit={handleSubmit} className="glass-card p-5 sm:p-7 space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-extrabold text-[#0A1F44] dark:text-white">
          Profil & CV
        </h1>
        <p className="text-xs sm:text-sm text-[#0A1F44]/65 dark:text-white/65 mt-1">
          Perubahan akan langsung tampil di halaman utama portofolio.
        </p>
      </div>

      {/* Foto & CV */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="glass-pill rounded-2xl p-4 flex items-center gap-4">
          <div className="water-ring-outer p-1.5 rounded-full shrink-0">
            {form.photo_url ? (
              <img
                src={form.photo_url}
                alt="Preview foto"
                className="w-16 h-16 rounded-full object-cover"
              />
            ) : (
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#0066FF] to-cyan-400 flex items-center justify-center text-white text-2xl font-bold">
                {(form.name || "R").charAt(0).toUpperCase()}
              </div>
            )}
          </div>
          <div className="space-y-2 min-w-0">
            <div className="text-xs font-bold text-[#0A1F44] dark:text-white">
              Foto Profil
            </div>
            <div className="flex flex-wrap gap-2">
              <label className="cursor-pointer glass-btn-primary inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[11px] font-semibold text-white">
                {uploadingPhoto ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Upload className="w-3.5 h-3.5" />
                )}
                <span>{uploadingPhoto ? "Mengunggah..." : "Pilih Foto"}</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) uploadFile(f, "photo_url", setUploadingPhoto);
                    e.target.value = "";
                  }}
                />
              </label>
              {form.photo_url && (
                <button
                  type="button"
                  onClick={() => setForm({ ...form, photo_url: "" })}
                  className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-semibold text-rose-600 dark:text-rose-400 bg-rose-500/10"
                >
                  <Trash2 className="w-3 h-3" />
                  Hapus
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="glass-pill rounded-2xl p-4 flex flex-col justify-center gap-2.5">
          <div className="flex items-center gap-2 text-xs font-bold text-[#0A1F44] dark:text-white">
            <FileText className="w-4 h-4 text-[#0066FF] dark:text-sky-300" />
            <span>File CV (PDF)</span>
          </div>
          {form.cv_url && (
            <a
              href={form.cv_url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[11px] text-[#0066FF] dark:text-[#60A5FA] truncate hover:underline"
            >
              {form.cv_url}
            </a>
          )}
          <div className="flex flex-wrap gap-2">
            <label className="cursor-pointer glass-btn-primary inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[11px] font-semibold text-white">
              {uploadingCv ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Upload className="w-3.5 h-3.5" />
              )}
              <span>{uploadingCv ? "Mengunggah..." : "Upload PDF"}</span>
              <input
                type="file"
                accept="application/pdf,.pdf"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) uploadFile(f, "cv_url", setUploadingCv);
                  e.target.value = "";
                }}
              />
            </label>
            {form.cv_url && (
              <button
                type="button"
                onClick={() => setForm({ ...form, cv_url: "" })}
                className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-semibold text-rose-600 dark:text-rose-400 bg-rose-500/10"
              >
                <Trash2 className="w-3 h-3" />
                Hapus
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Data Teks */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold mb-1.5">
            Nama Lengkap
          </label>
          <input
            type="text"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className={inputClass}
          />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1.5">
            Peran / Jabatan
          </label>
          <input
            type="text"
            required
            placeholder="UI/UX Designer & Web Enthusiast"
            value={form.role}
            onChange={(e) => setForm({ ...form, role: e.target.value })}
            className={inputClass}
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold mb-1.5">
          Deskripsi Singkat
        </label>
        <textarea
          rows={3}
          required
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          className={`${inputClass} resize-none`}
        />
      </div>

      {/* Statistik */}
      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        <div>
          <label className="block text-[11px] sm:text-xs font-semibold mb-1.5">
            Tahun Exp
          </label>
          <input
            type="number"
            min={0}
            value={form.years_exp}
            onChange={(e) =>
              setForm({ ...form, years_exp: Number(e.target.value) })
            }
            className={inputClass}
          />
        </div>
        <div>
          <label className="block text-[11px] sm:text-xs font-semibold mb-1.5">
            Proyek Selesai
          </label>
          <input
            type="number"
            min={0}
            value={form.projects_done}
            onChange={(e) =>
              setForm({ ...form, projects_done: Number(e.target.value) })
            }
            className={inputClass}
          />
        </div>
        <div>
          <label className="block text-[11px] sm:text-xs font-semibold mb-1.5">
            Klien Puas
          </label>
          <input
            type="number"
            min={0}
            value={form.clients}
            onChange={(e) =>
              setForm({ ...form, clients: Number(e.target.value) })
            }
            className={inputClass}
          />
        </div>
      </div>

      {/* Toggle Status Freelance */}
      <div className="glass-pill rounded-2xl px-4 py-3 flex items-center justify-between gap-4">
        <div>
          <div className="text-sm font-bold text-[#0A1F44] dark:text-white">
            Terbuka untuk Freelance
          </div>
          <div className="text-[11px] text-[#0A1F44]/60 dark:text-white/60">
            Tampilkan badge status hijau di samping foto profil.
          </div>
        </div>
        <button
          type="button"
          onClick={() => setForm({ ...form, is_available: !form.is_available })}
          aria-pressed={form.is_available}
          className={`relative w-12 h-7 rounded-full transition-colors shrink-0 ${
            form.is_available
              ? "bg-emerald-500"
              : "bg-slate-400/50 dark:bg-white/20"
          }`}
        >
          <span
            className={`absolute top-1 left-1 w-5 h-5 rounded-full bg-white shadow transition-transform ${
              form.is_available ? "translate-x-5" : "translate-x-0"
            }`}
          />
        </button>
      </div>

      <button
        type="submit"
        disabled={saving}
        className="glass-btn-primary inline-flex items-center justify-center gap-2 rounded-full px-7 py-3 text-sm font-semibold text-white hover:brightness-110 disabled:opacity-60 transition w-full sm:w-auto"
      >
        {saving ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          <Save className="w-4 h-4" />
        )}
        <span>{saving ? "Menyimpan..." : "Simpan Perubahan"}</span>
      </button>
    </form>
  );
}

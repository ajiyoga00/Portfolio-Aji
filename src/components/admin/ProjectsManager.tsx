"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Award,
  Briefcase,
  ExternalLink,
  FileText,
  Image as ImageIcon,
  Loader2,
  Pencil,
  Plus,
  Star,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { useToast } from "@/components/Providers";
import type { Project, ProjectType } from "@/types/database";

const EMPTY_FORM = {
  id: 0,
  type: "project" as ProjectType,
  title: "",
  description: "",
  image_url: "",
  tagsText: "",
  category: "Website",
  year: String(new Date().getFullYear()),
  demo_url: "",
  is_featured: true,
  sort_order: 0,
};

function isPdfUrl(url: string) {
  return url.toLowerCase().split("?")[0].endsWith(".pdf");
}

export default function ProjectsManager({
  initialProjects,
}: {
  initialProjects: Project[];
}) {
  const router = useRouter();
  const { showToast } = useToast();
  const [items, setItems] = useState<Project[]>(initialProjects);
  const [activeTab, setActiveTab] = useState<ProjectType>("project");
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);

  useEffect(() => {
    setItems(initialProjects);
  }, [initialProjects]);

  const projectCount = items.filter((i) => i.type === "project").length;
  const certCount = items.filter((i) => i.type === "certificate").length;
  const filteredItems = items.filter((i) => i.type === activeTab);

  const isCert = form.type === "certificate";

  const openCreate = () => {
    setForm({
      ...EMPTY_FORM,
      type: activeTab,
      category: activeTab === "certificate" ? "" : "Website",
    });
    setModalOpen(true);
  };

  const openEdit = (p: Project) => {
    setForm({
      id: p.id,
      type: p.type === "certificate" ? "certificate" : "project",
      title: p.title,
      description: p.description,
      image_url: p.image_url,
      tagsText: (p.tags || []).join(", "),
      category: p.category,
      year: p.year,
      demo_url: p.demo_url,
      is_featured: p.is_featured,
      sort_order: p.sort_order,
    });
    setModalOpen(true);
  };

  const handleUpload = async (file: File) => {
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal upload");
      setForm((prev) => ({ ...prev, image_url: data.url }));
      showToast(
        form.type === "certificate"
          ? "File sertifikat berhasil diunggah."
          : "Gambar proyek berhasil diunggah.",
      );
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Gagal upload file",
        "error",
      );
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      type: form.type,
      title: form.title.trim(),
      description: form.description.trim(),
      image_url: form.image_url,
      tags: form.tagsText
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      category:
        form.category.trim() ||
        (form.type === "certificate" ? "Sertifikat" : "Website"),
      year: form.year.trim() || String(new Date().getFullYear()),
      demo_url: form.demo_url.trim(),
      is_featured: form.is_featured,
      sort_order: Number(form.sort_order) || 0,
    };

    try {
      const isEdit = Boolean(form.id);
      const res = await fetch(
        isEdit ? `/api/projects/${form.id}` : "/api/projects",
        {
          method: isEdit ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal menyimpan");
      showToast(
        payload.type === "certificate"
          ? isEdit
            ? "Sertifikat diperbarui."
            : "Sertifikat ditambahkan."
          : isEdit
            ? "Project diperbarui."
            : "Project ditambahkan.",
      );
      setActiveTab(payload.type);
      setModalOpen(false);
      router.refresh();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Gagal menyimpan data",
        "error",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item: Project) => {
    const label = item.type === "certificate" ? "sertifikat" : "project";
    if (!confirm(`Hapus ${label} "${item.title}"?`)) return;
    try {
      const res = await fetch(`/api/projects/${item.id}`, { method: "DELETE" });
      if (!res.ok) throw new Error();
      setItems((prev) => prev.filter((x) => x.id !== item.id));
      showToast(
        item.type === "certificate"
          ? "Sertifikat dihapus."
          : "Project dihapus.",
      );
      router.refresh();
    } catch {
      showToast("Gagal menghapus data.", "error");
    }
  };

  const inputClass =
    "w-full h-11 px-4 rounded-2xl bg-white/70 dark:bg-white/5 border border-white/80 dark:border-white/15 focus:outline-none focus:ring-2 focus:ring-[#0066FF] dark:focus:ring-[#2E8CFF] text-base sm:text-sm text-[#0A1F44] dark:text-white";

  return (
    <div className="flex flex-col gap-5">
      {/* Header + Tombol Tambah + Tab Pilihan */}
      <div className="glass-card p-5 sm:p-6 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#0A1F44] dark:text-white">
              Proyek & Sertifikat
            </h1>
            <p className="text-xs sm:text-sm text-[#0A1F44]/65 dark:text-white/65 mt-0.5">
              {projectCount} project &bull; {certCount} sertifikat tersimpan.
            </p>
          </div>
          <button
            type="button"
            onClick={openCreate}
            className="glass-btn-primary inline-flex items-center gap-2 rounded-full h-11 px-5 text-sm font-semibold text-white hover:brightness-110 transition"
          >
            <Plus className="w-4 h-4" />
            <span>
              {activeTab === "certificate"
                ? "Tambah Sertifikat"
                : "Tambah Project"}
            </span>
          </button>
        </div>

        {/* Switcher 2 Pilihan: Project & Sertifikat */}
        <div
          role="tablist"
          aria-label="Filter proyek atau sertifikat"
          className="glass-pill rounded-full p-1 inline-flex items-center gap-1 w-full sm:w-fit"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "project"}
            onClick={() => setActiveTab("project")}
            className={`flex-1 sm:flex-none inline-flex items-center justify-center gap-2 rounded-full h-10 px-5 text-xs sm:text-sm font-semibold transition ${
              activeTab === "project"
                ? "glass-btn-primary text-white"
                : "text-[#0A1F44]/75 dark:text-white/75 hover:text-[#0A1F44] dark:hover:text-white"
            }`}
          >
            <Briefcase className="w-4 h-4 shrink-0" />
            <span>Project</span>
            <span
              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                activeTab === "project"
                  ? "bg-white/25 text-white"
                  : "bg-[#0066FF]/12 text-[#0066FF] dark:bg-[#2E8CFF]/25 dark:text-sky-200"
              }`}
            >
              {projectCount}
            </span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "certificate"}
            onClick={() => setActiveTab("certificate")}
            className={`flex-1 sm:flex-none inline-flex items-center justify-center gap-2 rounded-full h-10 px-5 text-xs sm:text-sm font-semibold transition ${
              activeTab === "certificate"
                ? "glass-btn-primary text-white"
                : "text-[#0A1F44]/75 dark:text-white/75 hover:text-[#0A1F44] dark:hover:text-white"
            }`}
          >
            <Award className="w-4 h-4 shrink-0" />
            <span>Sertifikat</span>
            <span
              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                activeTab === "certificate"
                  ? "bg-white/25 text-white"
                  : "bg-[#0066FF]/12 text-[#0066FF] dark:bg-[#2E8CFF]/25 dark:text-sky-200"
              }`}
            >
              {certCount}
            </span>
          </button>
        </div>
      </div>

      {/* Grid Item */}
      {filteredItems.length === 0 ? (
        <div className="glass-card p-10 text-center text-sm text-[#0A1F44]/60 dark:text-white/60">
          Belum ada {activeTab === "certificate" ? "sertifikat" : "project"}.
          Klik{" "}
          <strong>
            {activeTab === "certificate"
              ? "Tambah Sertifikat"
              : "Tambah Project"}
          </strong>{" "}
          untuk mulai mengisi.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredItems.map((p) => {
            const pdf = Boolean(p.image_url) && isPdfUrl(p.image_url);
            return (
              <article
                key={p.id}
                className="glass-card overflow-hidden flex flex-col"
              >
                <div className="relative h-40 bg-sky-100/70 dark:bg-[#0B2342]">
                  {p.image_url ? (
                    pdf ? (
                      <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-[#0066FF] dark:text-sky-300">
                        <FileText className="w-9 h-9" />
                        <a
                          href={p.image_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-semibold hover:underline"
                        >
                          <span>Buka PDF</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    ) : (
                      <img
                        src={p.image_url}
                        alt={p.title}
                        className="w-full h-full object-cover"
                      />
                    )
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[#0066FF]/40 dark:text-sky-300/35">
                      {p.type === "certificate" ? (
                        <Award className="w-9 h-9" />
                      ) : (
                        <ImageIcon className="w-8 h-8" />
                      )}
                    </div>
                  )}

                  {p.is_featured && (
                    <span className="absolute top-2.5 left-2.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-semibold bg-amber-400/90 text-[#0A1F44]">
                      <Star className="w-3 h-3 fill-[#0A1F44]" />
                      Unggulan
                    </span>
                  )}
                  <span className="absolute top-2.5 right-2.5 glass-pill px-2.5 py-0.5 rounded-full text-[10.5px] font-semibold">
                    {p.year}
                  </span>
                </div>

                <div className="p-4 flex-1 flex flex-col gap-2">
                  <div className="flex flex-wrap gap-1.5">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#0066FF]/15 text-[#0066FF] dark:bg-[#2E8CFF]/30 dark:text-sky-200">
                      {p.category}
                    </span>
                    {(p.tags || []).slice(0, 3).map((tag) => (
                      <span
                        key={tag}
                        className="px-2 py-0.5 rounded-full text-[10px] glass-pill"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  <h2 className="text-sm font-bold text-[#0A1F44] dark:text-white">
                    {p.title}
                  </h2>

                  {p.description && (
                    <p className="text-xs text-[#0A1F44]/65 dark:text-white/65 line-clamp-2 flex-1">
                      {p.description}
                    </p>
                  )}

                  <div className="flex items-center justify-between gap-2 pt-3 mt-auto border-t border-[#0A1F44]/10 dark:border-white/10">
                    <span className="text-[10.5px] text-[#0A1F44]/50 dark:text-white/50">
                      Urutan: {p.sort_order}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openEdit(p)}
                        className="glass-pill inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold hover:brightness-105 transition"
                      >
                        <Pencil className="w-3 h-3" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(p)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold text-rose-600 dark:text-rose-400 bg-rose-500/10 hover:bg-rose-500/20 transition"
                      >
                        <Trash2 className="w-3 h-3" />
                        Hapus
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Modal Tambah / Edit */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-[#020B1A]/55 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="glass-card w-full max-w-xl p-5 sm:p-7 my-auto max-h-[92dvh] overflow-y-auto flex flex-col gap-5">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-[#0A1F44] dark:text-white">
                {form.id
                  ? isCert
                    ? "Edit Sertifikat"
                    : "Edit Project"
                  : isCert
                    ? "Tambah Sertifikat"
                    : "Tambah Project"}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="w-9 h-9 rounded-full glass-pill flex items-center justify-center"
                aria-label="Tutup"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              {/* Pilihan Jenis di dalam Modal */}
              <div className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold pl-1">Jenis Konten</span>
                <div className="glass-pill rounded-full p-1 grid grid-cols-2 gap-1">
                  <button
                    type="button"
                    onClick={() =>
                      setForm((prev) => ({
                        ...prev,
                        type: "project",
                        category:
                          prev.category === "Sertifikat"
                            ? "Website"
                            : prev.category,
                      }))
                    }
                    className={`inline-flex items-center justify-center gap-2 rounded-full h-10 text-xs font-semibold transition ${
                      !isCert
                        ? "glass-btn-primary text-white"
                        : "text-[#0A1F44]/75 dark:text-white/75"
                    }`}
                  >
                    <Briefcase className="w-3.5 h-3.5" />
                    <span>Project</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setForm((prev) => ({
                        ...prev,
                        type: "certificate",
                        category:
                          prev.category === "Website" ? "" : prev.category,
                      }))
                    }
                    className={`inline-flex items-center justify-center gap-2 rounded-full h-10 text-xs font-semibold transition ${
                      isCert
                        ? "glass-btn-primary text-white"
                        : "text-[#0A1F44]/75 dark:text-white/75"
                    }`}
                  >
                    <Award className="w-3.5 h-3.5" />
                    <span>Sertifikat</span>
                  </button>
                </div>
              </div>

              {/* Upload Preview */}
              <div className="glass-pill rounded-2xl p-3 flex items-center gap-4">
                <div className="w-24 h-16 rounded-xl overflow-hidden bg-sky-100/70 dark:bg-[#0B2342] shrink-0 flex items-center justify-center">
                  {form.image_url ? (
                    isPdfUrl(form.image_url) ? (
                      <FileText className="w-6 h-6 text-[#0066FF] dark:text-sky-300" />
                    ) : (
                      <img
                        src={form.image_url}
                        alt="Preview"
                        className="w-full h-full object-cover"
                      />
                    )
                  ) : isCert ? (
                    <Award className="w-6 h-6 text-[#0066FF]/45" />
                  ) : (
                    <ImageIcon className="w-5 h-5 text-[#0066FF]/45" />
                  )}
                </div>
                <div className="flex flex-col gap-1.5 min-w-0">
                  <label className="cursor-pointer glass-btn-primary inline-flex items-center justify-center gap-1.5 rounded-full px-3.5 h-9 text-xs font-semibold text-white w-fit">
                    {uploading ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Upload className="w-3.5 h-3.5" />
                    )}
                    <span>
                      {uploading
                        ? "Mengunggah..."
                        : isCert
                          ? "Upload Gambar / PDF"
                          : "Upload Gambar"}
                    </span>
                    <input
                      type="file"
                      accept={
                        isCert ? "image/*,application/pdf,.pdf" : "image/*"
                      }
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handleUpload(f);
                        e.target.value = "";
                      }}
                    />
                  </label>
                  {form.image_url && (
                    <button
                      type="button"
                      onClick={() => setForm({ ...form, image_url: "" })}
                      className="text-left text-[11px] font-semibold text-rose-600 dark:text-rose-400"
                    >
                      Hapus file
                    </button>
                  )}
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold pl-1">
                  {isCert ? "Judul Sertifikat" : "Judul Project"}
                </label>
                <input
                  type="text"
                  required
                  placeholder={
                    isCert
                      ? "Belajar Dasar Pemrograman Web"
                      : "Aplikasi E-Commerce Modern"
                  }
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className={inputClass}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold pl-1">
                  {isCert ? "Keterangan (opsional)" : "Deskripsi"}
                </label>
                <textarea
                  rows={3}
                  required={!isCert}
                  placeholder={
                    isCert
                      ? "Ringkasan materi atau kompetensi yang diraih..."
                      : "Jelaskan tujuan dan fitur utama proyek..."
                  }
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  className="w-full px-4 py-3 rounded-2xl bg-white/70 dark:bg-white/5 border border-white/80 dark:border-white/15 focus:outline-none focus:ring-2 focus:ring-[#0066FF] dark:focus:ring-[#2E8CFF] text-base sm:text-sm text-[#0A1F44] dark:text-white resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold pl-1">
                    {isCert ? "Penerbit" : "Kategori"}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder={
                      isCert
                        ? "Dicoding / Google / BNSP"
                        : "Mobile App / Website"
                    }
                    value={form.category}
                    onChange={(e) =>
                      setForm({ ...form, category: e.target.value })
                    }
                    className={inputClass}
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold pl-1">Tahun</label>
                  <input
                    type="text"
                    required
                    placeholder="2026"
                    value={form.year}
                    onChange={(e) => setForm({ ...form, year: e.target.value })}
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2 flex flex-col gap-1.5">
                  <label className="text-xs font-semibold pl-1">
                    {isCert
                      ? "Topik / Keahlian (pisahkan koma)"
                      : "Tags (pisahkan koma)"}
                  </label>
                  <input
                    type="text"
                    placeholder={
                      isCert ? "HTML, CSS, Web Design" : "UI/UX, Figma, Next.js"
                    }
                    value={form.tagsText}
                    onChange={(e) =>
                      setForm({ ...form, tagsText: e.target.value })
                    }
                    className={inputClass}
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold pl-1">Urutan</label>
                  <input
                    type="number"
                    value={form.sort_order}
                    onChange={(e) =>
                      setForm({ ...form, sort_order: Number(e.target.value) })
                    }
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold pl-1">
                  {isCert
                    ? "Link Kredensial / Verifikasi (opsional)"
                    : "Link Demo (opsional)"}
                </label>
                <input
                  type="url"
                  placeholder="https://..."
                  value={form.demo_url}
                  onChange={(e) =>
                    setForm({ ...form, demo_url: e.target.value })
                  }
                  className={inputClass}
                />
              </div>

              <label className="flex items-center gap-2.5 text-xs font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.is_featured}
                  onChange={(e) =>
                    setForm({ ...form, is_featured: e.target.checked })
                  }
                  className="w-4 h-4 accent-[#0066FF]"
                />
                <span>
                  {isCert
                    ? "Tampilkan sebagai sertifikat unggulan"
                    : "Tampilkan sebagai project unggulan"}
                </span>
              </label>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="glass-pill rounded-full h-11 px-5 text-xs font-semibold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="glass-btn-primary inline-flex items-center gap-1.5 rounded-full h-11 px-6 text-xs font-semibold text-white disabled:opacity-60"
                >
                  {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>
                    {saving
                      ? "Menyimpan..."
                      : isCert
                        ? "Simpan Sertifikat"
                        : "Simpan Project"}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Loader2, Pencil, Plus, Trash2, X } from "lucide-react";
import { useToast } from "@/components/Providers";
import type { Skill } from "@/types/database";

export default function SkillsManager({
  initialSkills,
}: {
  initialSkills: Skill[];
}) {
  const router = useRouter();
  const { showToast } = useToast();
  const [items, setItems] = useState<Skill[]>(initialSkills);
  const [name, setName] = useState("");
  const [sortOrder, setSortOrder] = useState(0);
  const [adding, setAdding] = useState(false);

  const [editingId, setEditingId] = useState<number | null>(null);
  const [editName, setEditName] = useState("");
  const [editOrder, setEditOrder] = useState(0);

  useEffect(() => {
    setItems(initialSkills);
  }, [initialSkills]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setAdding(true);
    try {
      const res = await fetch("/api/skills", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), sort_order: sortOrder }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal menambah");
      setName("");
      setSortOrder(0);
      showToast("Keahlian ditambahkan.");
      router.refresh();
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Gagal menambah keahlian",
        "error",
      );
    } finally {
      setAdding(false);
    }
  };

  const handleUpdate = async (id: number) => {
    if (!editName.trim()) return;
    try {
      const res = await fetch(`/api/skills/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: editName.trim(),
          sort_order: editOrder,
        }),
      });
      if (!res.ok) throw new Error();
      setEditingId(null);
      showToast("Keahlian diperbarui.");
      router.refresh();
    } catch {
      showToast("Gagal memperbarui keahlian.", "error");
    }
  };

  const handleDelete = async (id: number, skillName: string) => {
    if (!confirm(`Hapus keahlian "${skillName}"?`)) return;
    try {
      const res = await fetch(`/api/skills/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error();
      setItems((prev) => prev.filter((s) => s.id !== id));
      showToast("Keahlian dihapus.");
      router.refresh();
    } catch {
      showToast("Gagal menghapus keahlian.", "error");
    }
  };

  const inputClass =
    "px-4 py-2.5 rounded-2xl bg-white/70 dark:bg-white/5 border border-white/80 dark:border-white/15 focus:outline-none focus:ring-2 focus:ring-[#0066FF] dark:focus:ring-[#2E8CFF] text-sm text-[#0A1F44] dark:text-white";

  return (
    <>
      <div className="glass-card p-5 sm:p-6 space-y-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-[#0A1F44] dark:text-white">
            Kelola Keahlian
          </h1>
          <p className="text-xs sm:text-sm text-[#0A1F44]/65 dark:text-white/65 mt-0.5">
            Tambahkan skill yang akan tampil sebagai pill kaca di bagian
            Tentang.
          </p>
        </div>

        <form onSubmit={handleAdd} className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            required
            placeholder="Contoh: Figma, Next.js, Tailwind CSS"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={`${inputClass} flex-1`}
          />
          <input
            type="number"
            placeholder="Urutan"
            value={sortOrder}
            onChange={(e) => setSortOrder(Number(e.target.value))}
            className={`${inputClass} w-full sm:w-28`}
          />
          <button
            type="submit"
            disabled={adding}
            className="glass-btn-primary inline-flex items-center justify-center gap-2 rounded-full px-6 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
          >
            {adding ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Plus className="w-4 h-4" />
            )}
            <span>Tambah</span>
          </button>
        </form>
      </div>

      <div className="glass-card p-5 sm:p-6">
        {items.length === 0 ? (
          <p className="text-sm text-center text-[#0A1F44]/60 dark:text-white/60 py-6">
            Belum ada keahlian ditambahkan.
          </p>
        ) : (
          <div className="space-y-2.5">
            {items.map((skill) => {
              const editing = editingId === skill.id;
              return (
                <div
                  key={skill.id}
                  className="glass-pill rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3"
                >
                  {editing ? (
                    <>
                      <div className="flex flex-1 gap-2 min-w-[200px]">
                        <input
                          type="text"
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          className={`${inputClass} flex-1 py-1.5`}
                        />
                        <input
                          type="number"
                          value={editOrder}
                          onChange={(e) => setEditOrder(Number(e.target.value))}
                          className={`${inputClass} w-20 py-1.5`}
                        />
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleUpdate(skill.id)}
                          className="glass-btn-primary w-8 h-8 rounded-full flex items-center justify-center text-white"
                          aria-label="Simpan"
                        >
                          <Check className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setEditingId(null)}
                          className="glass-pill w-8 h-8 rounded-full flex items-center justify-center"
                          aria-label="Batal"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#0066FF]/12 text-[#0066FF] dark:bg-[#2E8CFF]/25 dark:text-sky-200">
                          #{skill.sort_order}
                        </span>
                        <span className="text-sm font-semibold text-[#0A1F44] dark:text-white truncate">
                          {skill.name}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => {
                            setEditingId(skill.id);
                            setEditName(skill.name);
                            setEditOrder(skill.sort_order);
                          }}
                          className="glass-pill w-8 h-8 rounded-full flex items-center justify-center hover:brightness-105"
                          aria-label="Edit keahlian"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(skill.id, skill.name)}
                          className="w-8 h-8 rounded-full flex items-center justify-center text-rose-600 dark:text-rose-400 bg-rose-500/10 hover:bg-rose-500/20"
                          aria-label="Hapus keahlian"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
}

"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCheck, Mail, Trash2 } from "lucide-react";
import { useToast } from "@/components/Providers";
import type { Message } from "@/types/database";

function formatDate(iso?: string) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Jakarta",
  }).format(d);
}

export default function MessagesManager({
  initialMessages,
}: {
  initialMessages: Message[];
}) {
  const router = useRouter();
  const { showToast } = useToast();
  const [items, setItems] = useState<Message[]>(initialMessages);

  useEffect(() => {
    setItems(initialMessages);
  }, [initialMessages]);

  const handleMarkRead = async (id: number) => {
    try {
      const res = await fetch(`/api/messages/${id}`, { method: "PATCH" });
      if (!res.ok) throw new Error();
      setItems((prev) =>
        prev.map((m) => (m.id === id ? { ...m, is_read: true } : m)),
      );
      showToast("Ditandai sudah dibaca.");
      router.refresh();
    } catch {
      showToast("Gagal memperbarui status pesan.", "error");
    }
  };

  const handleDelete = async (id: number, sender: string) => {
    if (!confirm(`Hapus pesan dari "${sender}"?`)) return;
    try {
      const res = await fetch(`/api/messages/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error();
      setItems((prev) => prev.filter((m) => m.id !== id));
      showToast("Pesan dihapus.");
      router.refresh();
    } catch {
      showToast("Gagal menghapus pesan.", "error");
    }
  };

  return (
    <>
      <div className="glass-card p-5 sm:p-6">
        <h1 className="text-xl sm:text-2xl font-extrabold text-[#0A1F44] dark:text-white">
          Kotak Pesan
        </h1>
        <p className="text-xs sm:text-sm text-[#0A1F44]/65 dark:text-white/65 mt-0.5">
          {items.length} pesan masuk dari formulir kontak portofolio.
        </p>
      </div>

      {items.length === 0 ? (
        <div className="glass-card p-10 text-center text-sm text-[#0A1F44]/60 dark:text-white/60">
          Belum ada pesan masuk.
        </div>
      ) : (
        <div className="space-y-4">
          {items.map((msg) => {
            const hasReadFlag = typeof msg.is_read === "boolean";
            const unread = hasReadFlag && !msg.is_read;
            return (
              <article
                key={msg.id}
                className={`glass-card p-5 space-y-3 ${
                  unread
                    ? "ring-1 ring-[#0066FF]/45 dark:ring-[#2E8CFF]/50"
                    : ""
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-sm font-bold text-[#0A1F44] dark:text-white">
                        {msg.name}
                      </h2>
                      {unread && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#0066FF] text-white">
                          Baru
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#0066FF] dark:text-[#60A5FA]">
                      {msg.email}
                    </p>
                  </div>
                  {msg.created_at && (
                    <span className="text-[11px] text-[#0A1F44]/55 dark:text-white/55">
                      {formatDate(msg.created_at)}
                    </span>
                  )}
                </div>

                <p className="text-sm text-[#0A1F44]/85 dark:text-white/85 whitespace-pre-line leading-relaxed">
                  {msg.message}
                </p>

                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#0A1F44]/10 dark:border-white/10">
                  <a
                    href={`mailto:${msg.email}?subject=Balasan%20Portofolio`}
                    className="glass-btn-primary inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold text-white"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    Balas Email
                  </a>
                  {unread && (
                    <button
                      onClick={() => handleMarkRead(msg.id)}
                      className="glass-pill inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold"
                    >
                      <CheckCheck className="w-3.5 h-3.5" />
                      Tandai Dibaca
                    </button>
                  )}
                  <button
                    onClick={() => handleDelete(msg.id, msg.name)}
                    className="inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400 bg-rose-500/10 hover:bg-rose-500/20 ml-auto"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Hapus
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </>
  );
}

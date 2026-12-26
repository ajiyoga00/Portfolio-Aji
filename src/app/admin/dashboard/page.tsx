import Link from "next/link";
import { RowDataPacket } from "mysql2";
import { ArrowRight, Briefcase, Mail, Sparkles, User } from "lucide-react";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const [profileRows] = await db.query<RowDataPacket[]>(
    "SELECT name, role, is_available FROM profile ORDER BY id ASC LIMIT 1",
  );
  const [[projectCount]] = await db.query<RowDataPacket[]>(
    "SELECT COUNT(*) AS total FROM projects",
  );
  const [[skillCount]] = await db.query<RowDataPacket[]>(
    "SELECT COUNT(*) AS total FROM skills",
  );
  const [[messageCount]] = await db.query<RowDataPacket[]>(
    "SELECT COUNT(*) AS total FROM messages",
  );
  const [recentProjects] = await db.query<RowDataPacket[]>(
    "SELECT id, title, category, year FROM projects ORDER BY sort_order ASC, id DESC LIMIT 4",
  );
  const [recentMessages] = await db.query<RowDataPacket[]>(
    "SELECT id, name, email, message FROM messages ORDER BY id DESC LIMIT 3",
  );

  const profile = profileRows[0];

  const shortcuts = [
    {
      href: "/admin/dashboard/profile",
      label: "Edit Profil & CV",
      desc: "Foto, biodata, angka statistik, PDF CV",
      icon: User,
    },
    {
      href: "/admin/dashboard/projects",
      label: "Kelola Proyek",
      desc: "Tambah, ubah, upload preview proyek",
      icon: Briefcase,
    },
    {
      href: "/admin/dashboard/skills",
      label: "Kelola Keahlian",
      desc: "Daftar skill & urutan tampil",
      icon: Sparkles,
    },
    {
      href: "/admin/dashboard/messages",
      label: "Kotak Pesan",
      desc: "Baca & kelola pesan pengunjung",
      icon: Mail,
    },
  ];

  return (
    <>
      <div className="glass-card p-5 sm:p-7">
        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#0066FF] dark:text-[#60A5FA]">
          Dashboard Admin
        </p>
        <h1 className="text-2xl sm:text-3xl font-extrabold mt-1 text-[#0A1F44] dark:text-white">
          Halo, {profile?.name || "Admin"}
        </h1>
        <p className="text-xs sm:text-sm text-[#0A1F44]/65 dark:text-white/65 mt-1">
          {profile?.role ||
            "Kelola seluruh konten portofolio Anda dari satu tempat."}
        </p>
      </div>

      {/* Bilah Statistik Menyatu */}
      <div className="glass-stats px-3 sm:px-6 py-4 grid grid-cols-2 sm:grid-cols-4 gap-y-4 sm:gap-y-0 sm:divide-x divide-[#0A1F44]/10 dark:divide-white/10">
        <div className="px-3">
          <div className="text-2xl font-extrabold text-[#0A1F44] dark:text-white">
            {Number(projectCount?.total || 0)}
          </div>
          <div className="text-[11px] text-[#0A1F44]/60 dark:text-white/60 mt-1">
            Total Proyek
          </div>
        </div>
        <div className="px-3">
          <div className="text-2xl font-extrabold text-[#0A1F44] dark:text-white">
            {Number(skillCount?.total || 0)}
          </div>
          <div className="text-[11px] text-[#0A1F44]/60 dark:text-white/60 mt-1">
            Keahlian
          </div>
        </div>
        <div className="px-3">
          <div className="text-2xl font-extrabold text-[#0A1F44] dark:text-white">
            {Number(messageCount?.total || 0)}
          </div>
          <div className="text-[11px] text-[#0A1F44]/60 dark:text-white/60 mt-1">
            Pesan Masuk
          </div>
        </div>
        <div className="px-3">
          <div className="inline-flex items-center gap-2 text-sm font-bold text-[#0A1F44] dark:text-white mt-1">
            <span
              className={`w-2.5 h-2.5 rounded-full ${
                profile?.is_available !== 0
                  ? "bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.9)]"
                  : "bg-slate-400"
              }`}
            />
            {profile?.is_available !== 0 ? "Tersedia" : "Sibuk"}
          </div>
          <div className="text-[11px] text-[#0A1F44]/60 dark:text-white/60 mt-1">
            Status Freelance
          </div>
        </div>
      </div>

      {/* Shortcut Cepat */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {shortcuts.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className="glass-card p-5 hover:brightness-105 transition group flex flex-col justify-between"
            >
              <div>
                <div className="w-10 h-10 rounded-2xl glass-pill flex items-center justify-center mb-3 text-[#0066FF] dark:text-sky-300">
                  <Icon className="w-4 h-4" />
                </div>
                <h2 className="text-sm font-bold text-[#0A1F44] dark:text-white">
                  {item.label}
                </h2>
                <p className="text-[11.5px] text-[#0A1F44]/60 dark:text-white/60 mt-1">
                  {item.desc}
                </p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#0066FF] dark:text-[#60A5FA]">
                Buka
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition" />
              </span>
            </Link>
          );
        })}
      </div>

      {/* Proyek & Pesan Terbaru */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="glass-card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold text-[#0A1F44] dark:text-white">
              Proyek Terbaru
            </h2>
            <Link
              href="/admin/dashboard/projects"
              className="text-xs font-semibold text-[#0066FF] dark:text-[#60A5FA]"
            >
              Kelola
            </Link>
          </div>
          {recentProjects.length === 0 ? (
            <p className="text-xs text-[#0A1F44]/55 dark:text-white/55">
              Belum ada proyek.
            </p>
          ) : (
            <div className="space-y-2.5">
              {recentProjects.map((p) => (
                <div
                  key={p.id}
                  className="glass-pill rounded-2xl px-4 py-3 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[#0A1F44] dark:text-white truncate">
                      {p.title}
                    </div>
                    <div className="text-[11px] text-[#0A1F44]/60 dark:text-white/60">
                      {p.category}
                    </div>
                  </div>
                  <span className="text-[11px] font-semibold text-[#0066FF] dark:text-sky-300 shrink-0">
                    {p.year}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="glass-card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold text-[#0A1F44] dark:text-white">
              Pesan Terbaru
            </h2>
            <Link
              href="/admin/dashboard/messages"
              className="text-xs font-semibold text-[#0066FF] dark:text-[#60A5FA]"
            >
              Lihat Semua
            </Link>
          </div>
          {recentMessages.length === 0 ? (
            <p className="text-xs text-[#0A1F44]/55 dark:text-white/55">
              Belum ada pesan masuk.
            </p>
          ) : (
            <div className="space-y-2.5">
              {recentMessages.map((m) => (
                <div key={m.id} className="glass-pill rounded-2xl px-4 py-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-[#0A1F44] dark:text-white truncate">
                      {m.name}
                    </span>
                    <span className="text-[10.5px] text-[#0A1F44]/55 dark:text-white/55 truncate">
                      {m.email}
                    </span>
                  </div>
                  <p className="text-xs text-[#0A1F44]/70 dark:text-white/70 mt-1 line-clamp-2">
                    {m.message}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}

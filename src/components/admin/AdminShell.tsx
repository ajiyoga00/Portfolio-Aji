"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { motion } from "framer-motion";
import {
  Briefcase,
  ExternalLink,
  LayoutDashboard,
  Loader2,
  LogOut,
  Mail,
  Moon,
  Sparkles,
  Sun,
  User,
} from "lucide-react";
import { useToast } from "@/components/Providers";
import WaterBackdrop from "@/components/WaterBackdrop";

const MENU = [
  { href: "/admin/dashboard", label: "Ringkasan", icon: LayoutDashboard },
  { href: "/admin/dashboard/profile", label: "Profil", icon: User },
  { href: "/admin/dashboard/projects", label: "Proyek", icon: Briefcase },
  { href: "/admin/dashboard/skills", label: "Keahlian", icon: Sparkles },
  { href: "/admin/dashboard/messages", label: "Pesan", icon: Mail },
];

export default function AdminShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { resolvedTheme, setTheme } = useTheme();
  const { showToast } = useToast();
  const [mounted, setMounted] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => setMounted(true), []);

  const isActive = (href: string) =>
    href === "/admin/dashboard" ? pathname === href : pathname.startsWith(href);

  const activeItem = MENU.find((item) => isActive(item.href));

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      showToast("Berhasil keluar.");
      router.push("/admin/login");
      router.refresh();
    } catch {
      showToast("Gagal logout.", "error");
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <div className="relative isolate min-h-[100dvh] w-full overflow-x-clip pb-28 lg:pb-10">
      {/* Latar air 3 lapis (gradasi + /water.jpg + riak + gelembung) */}
      <WaterBackdrop />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 pt-4 lg:pt-6 flex flex-col lg:flex-row gap-5 lg:gap-6">
        {/* Sidebar Desktop Kaca Air */}
        <aside className="hidden lg:flex lg:flex-col lg:w-64 shrink-0 glass-card p-5 h-[calc(100dvh-3rem)] sticky top-6">
          <Link
            href="/admin/dashboard"
            className="inline-flex items-center gap-1.5 text-xl font-extrabold tracking-tight text-[#062644] dark:text-sky-50 px-2 mb-7 shrink-0"
          >
            <span>Portfolio</span>
            <span className="w-2 h-2 rounded-full bg-gradient-to-tr from-sky-500 to-cyan-300 shadow-[0_0_10px_rgba(14,165,233,0.75)]" />
            <span className="ml-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-sky-500/15 text-[#0369A1] dark:bg-cyan-400/20 dark:text-cyan-200 border border-sky-400/25 dark:border-cyan-300/25">
              Admin
            </span>
          </Link>

          <nav
            aria-label="Navigasi admin"
            className="flex flex-col gap-1.5 flex-1 overflow-y-auto pr-0.5"
          >
            {MENU.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`relative flex items-center gap-3 px-4 py-2.5 rounded-2xl text-sm font-semibold transition-colors ${
                    active
                      ? "text-white"
                      : "text-[#062644]/75 dark:text-sky-100/75 hover:text-[#062644] dark:hover:text-white hover:bg-white/35 dark:hover:bg-sky-200/10"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="admin-sidebar-active"
                      transition={{
                        type: "spring",
                        stiffness: 420,
                        damping: 34,
                      }}
                      className="glass-btn-primary absolute inset-0 rounded-2xl"
                    />
                  )}
                  <Icon className="w-4 h-4 shrink-0 relative z-10" />
                  <span className="relative z-10">{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="pt-4 mt-2 border-t border-sky-900/10 dark:border-sky-100/12 space-y-2 shrink-0">
            <Link
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="glass-pill w-full flex items-center justify-center gap-2 rounded-full py-2.5 text-xs font-semibold text-[#062644] dark:text-sky-50 hover:brightness-105 transition"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Lihat Website</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="w-full flex items-center justify-center gap-2 rounded-full py-2.5 text-xs font-semibold text-rose-600 dark:text-rose-300 hover:bg-rose-500/12 disabled:opacity-60 transition"
            >
              {loggingOut ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <LogOut className="w-3.5 h-3.5" />
              )}
              <span>{loggingOut ? "Keluar..." : "Keluar"}</span>
            </button>
          </div>
        </aside>

        {/* Area Konten */}
        <div className="flex-1 min-w-0">
          {/* Header Kapsul Kaca Air */}
          <header className="sticky top-3 lg:top-6 z-30 glass-nav-capsule rounded-full px-4 sm:px-5 h-14 flex items-center justify-between gap-3 mb-5">
            <Link
              href="/admin/dashboard"
              className="lg:hidden inline-flex items-center gap-1.5 text-[16px] font-extrabold text-[#062644] dark:text-sky-50 whitespace-nowrap"
            >
              <span>Portfolio</span>
              <span className="w-2 h-2 rounded-full bg-gradient-to-tr from-sky-500 to-cyan-300 shadow-[0_0_8px_rgba(14,165,233,0.7)]" />
              <span className="text-[10.5px] font-semibold px-2 py-0.5 rounded-full bg-sky-500/15 text-[#0369A1] dark:bg-cyan-400/20 dark:text-cyan-200 border border-sky-400/25 ml-0.5">
                Admin
              </span>
            </Link>

            <div className="hidden lg:flex items-center gap-2 text-xs font-semibold text-[#062644]/70 dark:text-sky-100/70">
              <span>Panel Manajemen Portofolio</span>
              {activeItem && (
                <>
                  <span className="opacity-40">•</span>
                  <span className="text-[#0369A1] dark:text-cyan-300">
                    {activeItem.label}
                  </span>
                </>
              )}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <Link
                href="/"
                target="_blank"
                rel="noopener noreferrer"
                className="lg:hidden glass-pill w-9 h-9 rounded-full flex items-center justify-center text-[#062644] dark:text-sky-50 hover:scale-105 active:scale-95 transition"
                aria-label="Lihat website"
              >
                <ExternalLink className="w-4 h-4" />
              </Link>
              <button
                type="button"
                onClick={() =>
                  setTheme(resolvedTheme === "dark" ? "light" : "dark")
                }
                className="glass-pill w-9 h-9 rounded-full flex items-center justify-center hover:scale-105 active:scale-95 transition"
                aria-label="Ganti tema"
              >
                {mounted && resolvedTheme === "dark" ? (
                  <Sun className="w-4 h-4 text-amber-300" />
                ) : (
                  <Moon className="w-4 h-4 text-[#062644]" />
                )}
              </button>
              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className="lg:hidden glass-pill w-9 h-9 rounded-full flex items-center justify-center text-rose-600 dark:text-rose-300 disabled:opacity-60 hover:scale-105 active:scale-95 transition"
                aria-label="Keluar"
              >
                {loggingOut ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <LogOut className="w-4 h-4" />
                )}
              </button>
            </div>
          </header>

          <main className="space-y-5">{children}</main>

          {/* Spacer safe-area iPhone agar konten bawah tidak tertutup kapsul nav */}
          <div
            className="h-[env(safe-area-inset-bottom)] lg:hidden"
            aria-hidden="true"
          />
        </div>
      </div>

      {/* Navigasi Kapsul Bawah (Mobile & Tablet) */}
      <nav
        aria-label="Navigasi bawah admin"
        className="fixed left-3 right-3 z-40 lg:hidden max-w-[460px] mx-auto"
        style={{ bottom: "max(0.75rem, env(safe-area-inset-bottom))" }}
      >
        <div className="glass-nav-capsule rounded-full p-1.5 flex items-center justify-between gap-0.5">
          {MENU.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative flex-1 min-w-0 flex flex-col items-center justify-center gap-0.5 px-1 py-2 rounded-full text-[10px] font-semibold transition-colors ${
                  active
                    ? "text-[#0369A1] dark:text-white"
                    : "text-[#062644]/65 dark:text-sky-100/65"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="admin-mobile-nav-active"
                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    className="absolute inset-0 rounded-full bg-white/75 dark:bg-sky-400/24 border border-white/90 dark:border-cyan-200/35 shadow-[0_4px_14px_-4px_rgba(2,132,199,0.28),inset_0_1px_0_rgba(255,255,255,0.95)]"
                  />
                )}
                <Icon className="w-[17px] h-[17px] relative z-10 shrink-0" />
                <span className="relative z-10 truncate max-w-full">
                  {item.label}
                </span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

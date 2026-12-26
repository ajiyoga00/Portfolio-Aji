"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  Lock,
  Moon,
  Sun,
} from "lucide-react";
import { useToast } from "@/components/Providers";

export default function AdminLoginPage() {
  const router = useRouter();
  const { resolvedTheme, setTheme } = useTheme();
  const { showToast } = useToast();
  const [mounted, setMounted] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => setMounted(true), []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Login gagal", "error");
        return;
      }
      showToast("Berhasil masuk ke panel admin.");
      router.push("/admin/dashboard");
      router.refresh();
    } catch {
      showToast("Tidak dapat terhubung ke server.", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="relative min-h-screen w-full flex flex-col items-center px-5 sm:px-6 overflow-x-clip"
      style={{
        minHeight: "100dvh",
        paddingTop: "max(1.25rem, env(safe-area-inset-top))",
        paddingBottom: "max(1.5rem, env(safe-area-inset-bottom))",
      }}
    >
      {/* Cahaya latar air */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-24 -right-24 w-72 h-72 sm:w-96 sm:h-96 rounded-full bg-sky-300/35 dark:bg-blue-600/25 blur-3xl" />
        <div className="absolute -bottom-24 -left-24 w-72 h-72 sm:w-96 sm:h-96 rounded-full bg-blue-200/40 dark:bg-cyan-500/15 blur-3xl" />
      </div>

      {/* Kolom sejajar: header & kartu berbagi lebar yang sama */}
      <div className="w-full max-w-[400px] sm:max-w-[420px] flex-1 flex flex-col gap-6">
        {/* Bar Atas */}
        <header className="w-full flex items-center justify-between pt-1 shrink-0">
          <Link
            href="/"
            className="glass-pill inline-flex items-center gap-2 rounded-full h-10 px-4 text-xs font-semibold text-[#0A1F44] dark:text-white hover:brightness-105 active:scale-[0.98] touch-manipulation transition"
          >
            <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
            <span>Portofolio</span>
          </Link>

          <button
            type="button"
            onClick={() =>
              setTheme(resolvedTheme === "dark" ? "light" : "dark")
            }
            className="glass-pill w-10 h-10 rounded-full inline-flex items-center justify-center hover:scale-105 active:scale-95 touch-manipulation transition shrink-0"
            aria-label="Ganti tema"
          >
            {mounted && resolvedTheme === "dark" ? (
              <Sun className="w-4 h-4 text-amber-300" />
            ) : (
              <Moon className="w-4 h-4 text-[#0A1F44]" />
            )}
          </button>
        </header>

        {/* Kartu Login Kaca */}
        <main className="w-full flex-1 flex flex-col justify-center pb-6 sm:pb-10">
          <div className="glass-card w-full p-6 sm:p-8 flex flex-col gap-6">
            {/* Identitas */}
            <div className="flex flex-col items-center text-center gap-3">
              <div className="water-ring-outer w-14 h-14 sm:w-16 sm:h-16 rounded-full flex items-center justify-center shrink-0">
                <Lock className="w-5 h-5 sm:w-6 sm:h-6 text-[#0066FF] dark:text-sky-300" />
              </div>

              <div className="flex flex-col items-center gap-1.5">
                <div className="inline-flex items-center gap-1.5 text-[22px] sm:text-2xl font-extrabold tracking-tight leading-none text-[#0A1F44] dark:text-white">
                  <span>Portfolio</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-[#0066FF] dark:bg-[#2E8CFF]" />
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#0066FF]/12 text-[#0066FF] dark:bg-[#2E8CFF]/25 dark:text-sky-200">
                    Admin
                  </span>
                </div>

                <p className="text-[13px] sm:text-sm leading-relaxed text-[#0A1F44]/65 dark:text-white/60 max-w-[260px] sm:max-w-[300px]">
                  Masuk untuk mengelola profil, proyek, keahlian, dan pesan.
                </p>
              </div>
            </div>

            {/* Form */}
            <form
              onSubmit={handleSubmit}
              className="w-full flex flex-col gap-4"
            >
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="admin-email"
                  className="text-xs font-semibold text-[#0A1F44]/80 dark:text-white/80 pl-1"
                >
                  Email Admin
                </label>
                <input
                  id="admin-email"
                  type="email"
                  inputMode="email"
                  autoCapitalize="none"
                  autoCorrect="off"
                  required
                  autoComplete="email"
                  placeholder="admin@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full h-12 px-4 rounded-2xl bg-white/65 dark:bg-white/5 border border-white/80 dark:border-white/15 focus:outline-none focus:ring-2 focus:ring-[#0066FF] dark:focus:ring-[#2E8CFF] text-base sm:text-sm text-[#0A1F44] dark:text-white placeholder:text-[#0A1F44]/40 dark:placeholder:text-white/35"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="admin-password"
                  className="text-xs font-semibold text-[#0A1F44]/80 dark:text-white/80 pl-1"
                >
                  Password
                </label>
                <div className="relative">
                  <input
                    id="admin-password"
                    type={showPass ? "text" : "password"}
                    required
                    autoComplete="current-password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full h-12 pl-4 pr-12 rounded-2xl bg-white/65 dark:bg-white/5 border border-white/80 dark:border-white/15 focus:outline-none focus:ring-2 focus:ring-[#0066FF] dark:focus:ring-[#2E8CFF] text-base sm:text-sm text-[#0A1F44] dark:text-white placeholder:text-[#0A1F44]/40 dark:placeholder:text-white/35"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((p) => !p)}
                    className="absolute right-1 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center rounded-xl text-[#0A1F44]/60 dark:text-white/60 hover:text-[#0A1F44] dark:hover:text-white touch-manipulation"
                    aria-label={
                      showPass ? "Sembunyikan password" : "Lihat password"
                    }
                  >
                    {showPass ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="mt-2 glass-btn-primary w-full h-12 inline-flex items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold text-white hover:brightness-110 disabled:opacity-60 active:scale-[0.99] touch-manipulation transition"
              >
                <span>
                  {loading ? "Memverifikasi..." : "Masuk ke Dashboard"}
                </span>
                {!loading && <ArrowRight className="w-4 h-4 shrink-0" />}
              </button>
            </form>
          </div>
        </main>
      </div>
    </div>
  );
}

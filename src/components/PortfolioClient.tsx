"use client";

import React, { useEffect, useRef, useState } from "react";
import { useTheme } from "next-themes";
import { motion, AnimatePresence, useInView } from "framer-motion";
import {
  X,
  Moon,
  Sun,
  Download,
  ArrowRight,
  Heart,
  ChevronRight,
  Home,
  User,
  Briefcase,
  Mail,
  Send,
  Sparkles,
  Award,
  FileText,
  ExternalLink,
  Loader2,
  Star,
} from "lucide-react";
import { useToast } from "@/components/Providers";
import WaterBackdrop from "@/components/WaterBackdrop";
import type { Profile, Project, Skill } from "@/types/database";

interface Props {
  profile: Profile | null;
  projects: Project[];
  skills: Skill[];
}

const NAV_ITEMS = [
  { id: "beranda", label: "Beranda", icon: Home },
  { id: "tentang", label: "Tentang", icon: User },
  { id: "proyek", label: "Proyek", icon: Briefcase },
  { id: "kontak", label: "Kontak", icon: Mail },
];

function isPdfUrl(url?: string) {
  if (!url) return false;
  return url.toLowerCase().split("?")[0].endsWith(".pdf");
}

function isSafeUrl(url?: string) {
  const trimmed = (url || "").trim();
  if (!trimmed) return false;
  return (
    trimmed.startsWith("/") ||
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://")
  );
}

function CountUp({
  target,
  suffix = "+",
}: {
  target: number;
  suffix?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!inView) return;
    if (target <= 0) {
      setCount(0);
      return;
    }
    let start = 0;
    const duration = 1100;
    const stepTime = 16;
    const increment = Math.max(1, Math.ceil(target / (duration / stepTime)));
    const timer = setInterval(() => {
      start += increment;
      if (start >= target) {
        setCount(target);
        clearInterval(timer);
      } else {
        setCount(start);
      }
    }, stepTime);
    return () => clearInterval(timer);
  }, [inView, target]);

  return (
    <span ref={ref}>
      {count}
      {suffix}
    </span>
  );
}

function getRoleChipLines(role?: string): [string, string] {
  const clean = (role || "Web Developer").split("&")[0].trim();
  const parts = clean.split(/\s+/);
  if (parts.length >= 2) {
    return [parts[0], parts.slice(1).join(" ")];
  }
  return [clean, "Specialist"];
}

export default function PortfolioClient({ profile, projects, skills }: Props) {
  const { resolvedTheme, setTheme } = useTheme();
  const { showToast } = useToast();
  const [mounted, setMounted] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("beranda");
  const [likedIds, setLikedIds] = useState<string[]>([]);
  const [workTab, setWorkTab] = useState<"project" | "certificate">("project");
  const [showAllProjects, setShowAllProjects] = useState(false);
  const [selectedItem, setSelectedItem] = useState<Project | null>(null);
  const [sending, setSending] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", message: "" });

  useEffect(() => setMounted(true), []);

  // Scroll-spy aktif untuk navbar atas & kapsul bawah
  useEffect(() => {
    const sections = NAV_ITEMS.map((item) =>
      document.getElementById(item.id),
    ).filter(Boolean) as HTMLElement[];
    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      { rootMargin: "-25% 0px -50% 0px", threshold: [0.1, 0.35, 0.6] },
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, []);

  // Kunci scroll & tombol Escape saat drawer / modal terbuka
  useEffect(() => {
    if (!drawerOpen && !selectedItem) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setDrawerOpen(false);
        setSelectedItem(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [drawerOpen, selectedItem]);

  const toggleLike = (id: string) => {
    setLikedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const scrollToSection = (id: string) => {
    setDrawerOpen(false);
    setActiveSection(id);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      showToast("Mohon lengkapi semua kolom pesan.", "error");
      return;
    }

    setSending(true);
    try {
      const res = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim(),
          message: form.message.trim(),
        }),
      });
      if (!res.ok) throw new Error();
      setForm({ name: "", email: "", message: "" });
      showToast("Pesan berhasil terkirim. Terima kasih!");
    } catch {
      showToast("Gagal mengirim pesan.", "error");
    } finally {
      setSending(false);
    }
  };

  const [roleTop, roleBottom] = getRoleChipLines(profile?.role);
  const displayName = profile?.name?.trim() || "Portfolio";
  const displayRole = profile?.role?.trim() || "Web Developer & UI/UX Designer";
  const displayDesc =
    profile?.description?.trim() ||
    "Membangun produk digital yang jernih, cepat, dan mudah digunakan di berbagai perangkat.";
  const isAvailable = profile?.is_available !== false;

  const projectItems = projects.filter(
    (p) => (p.type || "project") === "project",
  );
  const certItems = projects.filter((p) => p.type === "certificate");
  const activeItems = workTab === "project" ? projectItems : certItems;
  const visibleProjects = showAllProjects
    ? activeItems
    : activeItems.slice(0, 6);

  const switchWorkTab = (tab: "project" | "certificate") => {
    setWorkTab(tab);
    setShowAllProjects(false);
  };

  return (
    <div
      className="relative isolate min-h-[100dvh] w-full overflow-x-clip md:pb-16"
      style={{
        paddingBottom: "max(7rem, calc(5.5rem + env(safe-area-inset-bottom)))",
      }}
    >
      <WaterBackdrop />

      {/* HEADER KAPSUL KACA AIR */}
      <header className="sticky top-0 z-40 px-4 sm:px-6 pt-3">
        <div className="mx-auto max-w-6xl glass-nav-capsule rounded-full h-14 px-2.5 sm:px-3.5 md:px-5 flex items-center justify-between gap-3">
          {/* Kiri: Hamburger (Mobile) */}
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="md:hidden w-10 h-10 rounded-full glass-pill shrink-0 flex flex-col items-center justify-center gap-[4px] active:scale-95 transition"
            aria-label="Buka menu navigasi"
          >
            <span className="w-4 h-[1.8px] rounded-full bg-[#062644] dark:bg-sky-50" />
            <span className="w-2.5 h-[1.8px] rounded-full bg-sky-600 dark:bg-cyan-300 self-start ml-3" />
          </button>

          {/* Logo */}
          <a
            href="#beranda"
            onClick={(e) => {
              e.preventDefault();
              scrollToSection("beranda");
            }}
            className="inline-flex items-center gap-1.5 text-[16.5px] md:text-[18px] font-extrabold tracking-tight text-[#062644] dark:text-sky-50 whitespace-nowrap shrink-0 md:pl-1"
          >
            <span>Portfolio</span>
            <span className="w-2 h-2 rounded-full bg-gradient-to-tr from-sky-500 to-cyan-300 shadow-[0_0_10px_rgba(14,165,233,0.75)]" />
          </a>

          {/* Menu Desktop — Rapi dengan gelembung aktif sliding */}
          <nav
            aria-label="Navigasi utama"
            className="hidden md:flex items-center gap-1 p-1 rounded-full bg-white/25 dark:bg-sky-200/5 border border-white/55 dark:border-sky-100/12"
          >
            {NAV_ITEMS.map((item) => {
              const active = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => scrollToSection(item.id)}
                  className={`relative px-4 h-9 rounded-full text-[13px] font-semibold whitespace-nowrap transition-colors ${
                    active
                      ? "text-[#0369A1] dark:text-white"
                      : "text-[#062644]/72 dark:text-sky-100/72 hover:text-[#062644] dark:hover:text-white"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="desktop-nav-active"
                      transition={{
                        type: "spring",
                        stiffness: 420,
                        damping: 34,
                      }}
                      className="absolute inset-0 rounded-full bg-white/70 dark:bg-sky-400/22 border border-white/90 dark:border-cyan-200/35 shadow-[0_4px_14px_-4px_rgba(2,132,199,0.28),inset_0_1px_0_rgba(255,255,255,0.95)]"
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Kanan: Toggle Tema */}
          <button
            type="button"
            onClick={() =>
              setTheme(resolvedTheme === "dark" ? "light" : "dark")
            }
            className="w-10 h-10 rounded-full glass-pill shrink-0 flex items-center justify-center hover:scale-105 active:scale-95 transition"
            aria-label="Ganti tema terang atau gelap"
          >
            {mounted && resolvedTheme === "dark" ? (
              <Sun className="w-[17px] h-[17px] text-amber-300" />
            ) : (
              <Moon className="w-[17px] h-[17px] text-[#062644]" />
            )}
          </button>
        </div>
      </header>

      {/* DRAWER MOBILE — Kaca Air Melayang Rapi */}
      <AnimatePresence>
        {drawerOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDrawerOpen(false)}
              className="fixed inset-0 z-50 bg-[#021426]/40 backdrop-blur-sm md:hidden"
            />
            <motion.aside
              initial={{ x: "-105%", opacity: 0.7 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: "-105%", opacity: 0.7 }}
              transition={{ type: "spring", damping: 28, stiffness: 290 }}
              className="fixed top-3 left-3 bottom-3 z-50 w-[280px] max-w-[82vw] rounded-[28px] p-5 glass-surface-strong md:hidden flex flex-col justify-between"
              style={{
                paddingBottom: "max(1.25rem, env(safe-area-inset-bottom))",
              }}
            >
              <div>
                <div className="flex items-center justify-between pb-5 mb-4 border-b border-sky-900/10 dark:border-sky-100/12">
                  <div className="flex flex-col">
                    <span className="inline-flex items-center gap-1.5 text-lg font-extrabold text-[#062644] dark:text-sky-50">
                      Portfolio
                      <span className="w-2 h-2 rounded-full bg-gradient-to-tr from-sky-500 to-cyan-300" />
                    </span>
                    <span className="text-[11px] font-medium text-[#062644]/60 dark:text-sky-100/60 mt-0.5 truncate max-w-[180px]">
                      {displayName}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDrawerOpen(false)}
                    className="w-9 h-9 rounded-full glass-pill flex items-center justify-center active:scale-95 transition"
                    aria-label="Tutup menu"
                  >
                    <X className="w-4 h-4 text-[#062644] dark:text-sky-50" />
                  </button>
                </div>

                <nav className="flex flex-col gap-1.5" aria-label="Menu mobile">
                  {NAV_ITEMS.map((item) => {
                    const Icon = item.icon;
                    const active = activeSection === item.id;
                    return (
                      <button
                        type="button"
                        key={item.id}
                        onClick={() => scrollToSection(item.id)}
                        className={`flex items-center gap-3 px-4 h-12 rounded-2xl text-sm font-semibold transition ${
                          active
                            ? "glass-btn-primary text-white"
                            : "text-[#062644]/82 dark:text-sky-50/82 hover:bg-white/40 dark:hover:bg-sky-200/10"
                        }`}
                      >
                        <Icon className="w-4 h-4 shrink-0" />
                        <span>{item.label}</span>
                        {active && (
                          <ChevronRight className="w-4 h-4 ml-auto opacity-85" />
                        )}
                      </button>
                    );
                  })}
                </nav>
              </div>

              <div className="pt-4 border-t border-sky-900/10 dark:border-sky-100/12 flex flex-col gap-3">
                <div className="glass-pill rounded-2xl px-3.5 py-2.5 flex items-center gap-2.5">
                  <span
                    className={`w-2 h-2 rounded-full shrink-0 ${
                      isAvailable
                        ? "bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.9)]"
                        : "bg-slate-400"
                    }`}
                  />
                  <span className="text-[11.5px] font-semibold text-[#062644] dark:text-sky-50">
                    {isAvailable
                      ? "Terbuka untuk Freelance"
                      : "Fokus Proyek Saat Ini"}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setTheme(resolvedTheme === "dark" ? "light" : "dark")
                  }
                  className="glass-pill rounded-2xl h-11 px-3.5 flex items-center justify-between text-xs font-semibold text-[#062644] dark:text-sky-50"
                >
                  <span>
                    Mode{" "}
                    {mounted && resolvedTheme === "dark" ? "Gelap" : "Terang"}
                  </span>
                  {mounted && resolvedTheme === "dark" ? (
                    <Sun className="w-4 h-4 text-amber-300" />
                  ) : (
                    <Moon className="w-4 h-4 text-[#062644]" />
                  )}
                </button>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* KONTEN UTAMA */}
      <main className="mx-auto max-w-6xl px-5 pt-7 md:pt-12 space-y-12 md:space-y-20">
        {/* ================= BERANDA / HERO ================= */}
        <section id="beranda" className="scroll-mt-24">
          <div className="flex flex-col md:flex-row-reverse md:items-center md:justify-between gap-8 md:gap-12">
            {/* Foto Bulat Sempurna dengan Cincin Air + Badge */}
            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.45 }}
              className="flex items-center justify-between sm:justify-start md:justify-end gap-4 md:relative md:shrink-0"
            >
              <div className="relative shrink-0">
                {/* Riak cahaya luar */}
                <div className="pointer-events-none absolute -inset-3 rounded-full border border-white/70 dark:border-cyan-300/18 opacity-75" />
                <div className="water-ring-outer relative p-[10px] rounded-full">
                  <div className="p-[3px] rounded-full bg-white/75 dark:bg-sky-200/15">
                    <div className="w-[126px] h-[126px] sm:w-[152px] sm:h-[152px] md:w-[224px] md:h-[224px] aspect-square shrink-0 rounded-full overflow-hidden">
                      {profile?.photo_url && isSafeUrl(profile.photo_url) ? (
                        <img
                          src={profile.photo_url}
                          alt={displayName}
                          className="w-full h-full object-cover object-center block"
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-sky-500 via-cyan-400 to-blue-600 flex items-center justify-center text-white text-5xl md:text-6xl font-extrabold">
                          {displayName.charAt(0).toUpperCase()}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Badge Status Freelance */}
                {isAvailable && (
                  <div className="absolute -bottom-2 -right-3 sm:-right-4 glass-pill rounded-[16px] px-3 py-1.5 flex items-center gap-2 z-10">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.9)] shrink-0" />
                    <span className="text-[10px] md:text-[11px] leading-[1.2] font-semibold text-[#062644] dark:text-sky-50 whitespace-nowrap">
                      Terbuka untuk
                      <br />
                      Freelance
                    </span>
                  </div>
                )}
              </div>

              {/* Chip Peran Kaca Air */}
              <div className="glass-pill rounded-[18px] px-3.5 py-2.5 flex items-center gap-2.5 shrink-0 max-w-[165px] md:max-w-none md:absolute md:top-2 md:-left-20">
                <span className="w-7 h-7 rounded-full bg-white/65 dark:bg-cyan-400/15 border border-white/80 dark:border-cyan-200/25 flex items-center justify-center shrink-0">
                  <Sparkles className="w-3.5 h-3.5 text-sky-600 dark:text-cyan-300" />
                </span>
                <span className="text-[11.5px] leading-[1.22] font-semibold text-[#062644] dark:text-sky-50 truncate">
                  {roleTop}
                  <br />
                  {roleBottom}
                </span>
              </div>
            </motion.div>

            {/* Teks Hero Rata Kiri */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.08 }}
              className="text-left md:max-w-xl"
            >
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full glass-pill text-[10.5px] font-bold tracking-[0.14em] uppercase text-[#0284C7] dark:text-cyan-300 mb-3">
                HALO, SAYA
              </span>

              <h1 className="text-[34px] sm:text-[42px] md:text-[54px] font-extrabold tracking-[-0.025em] leading-[1.08] text-[#062644] dark:text-white">
                {displayName}
              </h1>

              <p className="text-[15px] md:text-[18px] font-semibold text-[#0369A1] dark:text-sky-300 mt-2">
                {displayRole}
              </p>

              <p className="text-[13.5px] md:text-[15px] leading-[1.65] text-[#062644]/72 dark:text-sky-100/72 mt-3 max-w-[390px] md:max-w-lg">
                {displayDesc}
              </p>

              <div className="flex flex-wrap items-center gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => scrollToSection("proyek")}
                  className="glass-btn-primary inline-flex items-center gap-3 rounded-full h-11 pl-5 pr-1.5 text-[13.5px] font-semibold text-white whitespace-nowrap hover:brightness-110 active:scale-[0.98] transition"
                >
                  <span>Lihat Proyek</span>
                  <span className="w-8 h-8 rounded-full border border-white/40 bg-white/18 flex items-center justify-center shrink-0">
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </button>

                {profile?.cv_url && isSafeUrl(profile.cv_url) ? (
                  <a
                    href={profile.cv_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    download
                    className="glass-pill inline-flex items-center gap-2 rounded-full h-11 px-5 text-[13.5px] font-semibold text-[#062644] dark:text-sky-50 whitespace-nowrap hover:brightness-105 active:scale-[0.98] transition"
                  >
                    <Download className="w-4 h-4 shrink-0" />
                    <span>Unduh CV</span>
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() => scrollToSection("kontak")}
                    className="glass-pill inline-flex items-center gap-2 rounded-full h-11 px-5 text-[13.5px] font-semibold text-[#062644] dark:text-sky-50 whitespace-nowrap hover:brightness-105 active:scale-[0.98] transition"
                  >
                    <Mail className="w-4 h-4 shrink-0" />
                    <span>Hubungi Saya</span>
                  </button>
                )}
              </div>
            </motion.div>
          </div>

          {/* BILAH STATISTIK KACA AIR */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.16 }}
            className="glass-stats mt-8 md:mt-11 px-3 sm:px-6 py-4 sm:py-5 grid grid-cols-3 divide-x divide-sky-900/10 dark:divide-sky-100/12"
          >
            <div className="px-2.5 sm:px-4 text-left">
              <div className="text-[22px] sm:text-3xl font-extrabold leading-none text-[#062644] dark:text-white">
                <CountUp target={profile?.years_exp ?? 0} />
              </div>
              <div className="text-[10.5px] sm:text-xs font-medium text-[#062644]/65 dark:text-sky-100/65 mt-1.5 leading-tight">
                Tahun Pengalaman
              </div>
            </div>

            <div className="px-3 sm:px-5 text-left">
              <div className="text-[22px] sm:text-3xl font-extrabold leading-none text-[#062644] dark:text-white">
                <CountUp target={profile?.projects_done ?? 0} />
              </div>
              <div className="text-[10.5px] sm:text-xs font-medium text-[#062644]/65 dark:text-sky-100/65 mt-1.5 leading-tight">
                Proyek Selesai
              </div>
            </div>

            <div className="px-3 sm:px-5 text-left">
              <div className="text-[22px] sm:text-3xl font-extrabold leading-none text-[#062644] dark:text-white">
                <CountUp target={profile?.clients ?? 0} />
              </div>
              <div className="text-[10.5px] sm:text-xs font-medium text-[#062644]/65 dark:text-sky-100/65 mt-1.5 leading-tight">
                Klien Puas
              </div>
            </div>
          </motion.div>
        </section>

        {/* ================= TENTANG & KEAHLIAN ================= */}
        <section id="tentang" className="scroll-mt-24">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.4 }}
            className="glass-card p-5 sm:p-7 md:p-9 flex flex-col gap-5"
          >
            <div className="flex flex-col gap-1.5">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-[0.14em] uppercase text-[#0284C7] dark:text-cyan-300">
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                <span>Tentang & Keahlian</span>
              </span>
              <h2 className="text-[20px] md:text-2xl font-extrabold text-[#062644] dark:text-white">
                Teknologi & Skill Utama
              </h2>
              <p className="text-[13px] md:text-[14.5px] leading-relaxed text-[#062644]/72 dark:text-sky-100/72 max-w-2xl">
                {displayDesc}
              </p>
            </div>

            {skills.length === 0 ? (
              <p className="text-xs sm:text-sm text-[#062644]/55 dark:text-sky-100/55">
                Daftar keahlian belum ditambahkan.
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {skills.map((skill) => (
                  <span
                    key={skill.id}
                    className="glass-pill rounded-full px-4 py-2 text-[12px] sm:text-[13px] font-semibold text-[#062644] dark:text-sky-50 hover:scale-[1.03] transition"
                  >
                    {skill.name}
                  </span>
                ))}
              </div>
            )}
          </motion.div>
        </section>

        {/* ================= PROYEK & SERTIFIKAT ================= */}
        <section id="proyek" className="scroll-mt-24">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-5 px-0.5">
            <div className="flex flex-col gap-1">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-[0.14em] uppercase text-[#0284C7] dark:text-cyan-300">
                <Briefcase className="w-3.5 h-3.5 shrink-0" />
                <span>Portofolio</span>
              </span>
              <h2 className="text-[20px] md:text-2xl font-extrabold text-[#062644] dark:text-white">
                {workTab === "certificate"
                  ? "Sertifikat & Pencapaian"
                  : "Proyek Pilihan"}
              </h2>
            </div>

            {activeItems.length > 6 && (
              <button
                type="button"
                onClick={() => setShowAllProjects((prev) => !prev)}
                className="inline-flex items-center gap-0.5 self-start sm:self-auto text-[12.5px] md:text-sm font-semibold text-[#0284C7] dark:text-cyan-300 hover:opacity-80 transition"
              >
                {showAllProjects ? "Ringkas" : "Lihat Semua"}
                <ChevronRight className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Tab Kapsul 2 Pilihan: Project & Sertifikat */}
          <div
            role="tablist"
            aria-label="Pilih Project atau Sertifikat"
            className="glass-nav-capsule rounded-full p-1 inline-flex items-center gap-1 mb-5 w-full sm:w-fit"
          >
            <button
              type="button"
              role="tab"
              aria-selected={workTab === "project"}
              onClick={() => switchWorkTab("project")}
              className={`relative flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 rounded-full h-10 px-5 text-[12.5px] md:text-[13px] font-semibold whitespace-nowrap transition-colors ${
                workTab === "project"
                  ? "text-white"
                  : "text-[#062644]/75 dark:text-sky-100/75 hover:text-[#062644] dark:hover:text-white"
              }`}
            >
              {workTab === "project" && (
                <motion.span
                  layoutId="work-tab-active"
                  transition={{ type: "spring", stiffness: 420, damping: 34 }}
                  className="glass-btn-primary absolute inset-0 rounded-full"
                />
              )}
              <Briefcase className="w-3.5 h-3.5 shrink-0 relative z-10" />
              <span className="relative z-10">
                Project ({projectItems.length})
              </span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={workTab === "certificate"}
              onClick={() => switchWorkTab("certificate")}
              className={`relative flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 rounded-full h-10 px-5 text-[12.5px] md:text-[13px] font-semibold whitespace-nowrap transition-colors ${
                workTab === "certificate"
                  ? "text-white"
                  : "text-[#062644]/75 dark:text-sky-100/75 hover:text-[#062644] dark:hover:text-white"
              }`}
            >
              {workTab === "certificate" && (
                <motion.span
                  layoutId="work-tab-active"
                  transition={{ type: "spring", stiffness: 420, damping: 34 }}
                  className="glass-btn-primary absolute inset-0 rounded-full"
                />
              )}
              <Award className="w-3.5 h-3.5 shrink-0 relative z-10" />
              <span className="relative z-10">
                Sertifikat ({certItems.length})
              </span>
            </button>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={workTab}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22 }}
            >
              {activeItems.length === 0 ? (
                <div className="glass-card p-10 text-center flex flex-col items-center gap-2 text-[#062644]/65 dark:text-sky-100/65">
                  {workTab === "certificate" ? (
                    <Award className="w-8 h-8 opacity-50" />
                  ) : (
                    <Briefcase className="w-8 h-8 opacity-50" />
                  )}
                  <p className="text-sm font-medium">
                    Belum ada{" "}
                    {workTab === "certificate" ? "sertifikat" : "proyek"} yang
                    dipublikasikan.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5">
                  {visibleProjects.map((project, idx) => {
                    const isCert = project.type === "certificate";
                    const liked = likedIds.includes(String(project.id));
                    const hasFile =
                      Boolean(project.image_url) &&
                      isSafeUrl(project.image_url);
                    const isPdf = hasFile && isPdfUrl(project.image_url);
                    const hasDemo =
                      Boolean(project.demo_url) && isSafeUrl(project.demo_url);

                    return (
                      <motion.article
                        key={project.id}
                        initial={{ opacity: 0, y: 18 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.12 }}
                        transition={{ delay: Math.min(idx * 0.04, 0.2) }}
                        className="glass-card overflow-hidden flex flex-col group"
                      >
                        {/* Bingkai Preview Media */}
                        <div className="relative p-2.5 pb-0">
                          <div
                            role="button"
                            tabIndex={0}
                            onClick={() => setSelectedItem(project)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter" || e.key === " ") {
                                e.preventDefault();
                                setSelectedItem(project);
                              }
                            }}
                            className="relative h-[176px] sm:h-[188px] w-full overflow-hidden rounded-[18px] bg-gradient-to-br from-sky-100/80 via-cyan-50/70 to-blue-100/70 dark:from-[#0a2a4d]/85 dark:via-[#061f3d]/85 dark:to-[#092b50]/85 border border-white/65 dark:border-sky-100/15 cursor-pointer"
                          >
                            {hasFile ? (
                              isPdf ? (
                                <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-[#0284C7] dark:text-cyan-300">
                                  <FileText className="w-9 h-9" />
                                  <a
                                    href={project.image_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    onClick={(e) => e.stopPropagation()}
                                    className="glass-pill inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-semibold text-[#0284C7] dark:text-cyan-200 hover:brightness-105 transition"
                                  >
                                    <span>Buka PDF</span>
                                    <ExternalLink className="w-3 h-3" />
                                  </a>
                                </div>
                              ) : (
                                <img
                                  src={project.image_url}
                                  alt={project.title}
                                  className="w-full h-full object-cover group-hover:scale-[1.04] transition duration-500"
                                />
                              )
                            ) : (
                              <div className="w-full h-full flex items-center justify-center gap-1.5 text-[#0284C7]/50 dark:text-cyan-300/40 font-bold text-sm">
                                {isCert && <Award className="w-5 h-5" />}
                                <span>{project.category}</span>
                              </div>
                            )}

                            {/* Label Unggulan */}
                            {project.is_featured && (
                              <span className="absolute top-2.5 left-2.5 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-amber-300/90 text-[#062644] backdrop-blur-md">
                                <Star className="w-3 h-3 fill-[#062644]" />
                                Unggulan
                              </span>
                            )}

                            {/* Tombol Suka */}
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleLike(String(project.id));
                              }}
                              aria-label={
                                isCert ? "Sukai sertifikat" : "Sukai proyek"
                              }
                              className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full glass-pill flex items-center justify-center hover:scale-110 active:scale-95 transition"
                            >
                              <Heart
                                className={`w-3.5 h-3.5 transition ${
                                  liked
                                    ? "fill-rose-500 text-rose-500"
                                    : "text-[#062644] dark:text-sky-50"
                                }`}
                              />
                            </button>
                          </div>
                        </div>

                        {/* Isi Kartu */}
                        <div className="p-4 pt-3.5 flex-1 flex flex-col gap-2">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="px-2.5 py-0.5 rounded-full text-[10.5px] font-semibold bg-sky-500/15 text-[#0369A1] dark:bg-cyan-400/20 dark:text-cyan-200 border border-sky-400/25 dark:border-cyan-300/25">
                              {project.category}
                            </span>
                            {(project.tags || []).slice(0, 2).map((tag) => (
                              <span
                                key={tag}
                                className="px-2.5 py-0.5 rounded-full text-[10.5px] font-medium glass-pill text-[#062644]/75 dark:text-sky-100/80"
                              >
                                {tag}
                              </span>
                            ))}
                            {project.year && (
                              <span className="ml-auto text-[10.5px] font-semibold text-[#062644]/55 dark:text-sky-100/55">
                                {project.year}
                              </span>
                            )}
                          </div>

                          <h3 className="text-[15.5px] font-bold text-[#062644] dark:text-white leading-snug">
                            {project.title}
                          </h3>

                          {project.description && (
                            <p className="text-[12px] leading-[1.5] text-[#062644]/68 dark:text-sky-100/68 line-clamp-2 flex-1">
                              {project.description}
                            </p>
                          )}

                          <div className="flex items-center justify-between gap-2 pt-3 mt-auto border-t border-sky-900/10 dark:border-sky-100/10">
                            <button
                              type="button"
                              onClick={() => setSelectedItem(project)}
                              className="text-[11.5px] font-semibold text-[#062644]/75 dark:text-sky-100/75 hover:text-[#0284C7] dark:hover:text-cyan-300 transition"
                            >
                              Detail
                            </button>

                            {hasDemo ? (
                              <a
                                href={project.demo_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="glass-pill inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-[11px] font-semibold text-[#0369A1] dark:text-cyan-200 hover:brightness-105 transition"
                              >
                                <span>{isCert ? "Kredensial" : "Demo"}</span>
                                <ExternalLink className="w-3 h-3" />
                              </a>
                            ) : isPdf ? (
                              <a
                                href={project.image_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="glass-pill inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-[11px] font-semibold text-[#0369A1] dark:text-cyan-200 hover:brightness-105 transition"
                              >
                                <span>PDF</span>
                                <ExternalLink className="w-3 h-3" />
                              </a>
                            ) : null}
                          </div>
                        </div>
                      </motion.article>
                    );
                  })}
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </section>

        {/* ================= KONTAK ================= */}
        <section id="kontak" className="scroll-mt-24">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.4 }}
            className="glass-card p-5 sm:p-7 md:p-9 grid grid-cols-1 md:grid-cols-5 gap-6 md:gap-9"
          >
            <div className="md:col-span-2 flex flex-col gap-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-[0.14em] uppercase text-[#0284C7] dark:text-cyan-300">
                <Mail className="w-3.5 h-3.5 shrink-0" />
                <span>Kontak</span>
              </span>
              <h2 className="text-[20px] md:text-2xl font-extrabold text-[#062644] dark:text-white">
                Hubungi Saya
              </h2>
              <p className="text-[13px] md:text-[14px] leading-relaxed text-[#062644]/70 dark:text-sky-100/70">
                Punya ide proyek, tawaran freelance, atau kolaborasi? Kirimkan
                pesan lewat formulir di samping.
              </p>
            </div>

            <form
              onSubmit={handleContactSubmit}
              className="md:col-span-3 flex flex-col gap-3.5"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <input
                  type="text"
                  required
                  placeholder="Nama Anda"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="glass-input w-full h-12 px-4 rounded-2xl text-base sm:text-sm"
                />
                <input
                  type="email"
                  inputMode="email"
                  required
                  placeholder="Email Anda"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="glass-input w-full h-12 px-4 rounded-2xl text-base sm:text-sm"
                />
              </div>

              <textarea
                rows={4}
                required
                placeholder="Tulis pesan Anda..."
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                className="glass-input w-full px-4 py-3 rounded-2xl text-base sm:text-sm resize-none"
              />

              <button
                type="submit"
                disabled={sending}
                className="glass-btn-primary w-full sm:w-fit inline-flex items-center justify-center gap-2 rounded-full px-7 h-12 text-[13.5px] font-semibold text-white hover:brightness-110 disabled:opacity-60 active:scale-[0.98] transition"
              >
                {sending ? (
                  <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                ) : (
                  <Send className="w-4 h-4 shrink-0" />
                )}
                <span>{sending ? "Mengirim..." : "Kirim Pesan"}</span>
              </button>
            </form>
          </motion.div>
        </section>

        {/* FOOTER */}
        <footer className="text-center text-xs font-medium text-[#062644]/55 dark:text-sky-100/55 pt-2 pb-1">
          © {new Date().getFullYear()} {displayName}. All rights reserved.
        </footer>
      </main>

      {/* NAVIGASI KAPSUL BAWAH (MOBILE) */}
      <nav
        aria-label="Navigasi bawah mobile"
        className="fixed left-3.5 right-3.5 z-40 md:hidden max-w-[390px] mx-auto"
        style={{ bottom: "max(0.75rem, env(safe-area-inset-bottom))" }}
      >
        <div className="glass-nav-capsule rounded-full p-1.5 flex items-center justify-between gap-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollToSection(item.id)}
                className={`relative flex-1 min-w-0 flex flex-col items-center justify-center gap-0.5 py-2 rounded-full text-[10px] font-semibold transition-colors ${
                  active
                    ? "text-[#0369A1] dark:text-white"
                    : "text-[#062644]/65 dark:text-sky-100/65"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="mobile-nav-active"
                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    className="absolute inset-0 rounded-full bg-white/75 dark:bg-sky-400/24 border border-white/90 dark:border-cyan-200/35 shadow-[0_4px_14px_-4px_rgba(2,132,199,0.28),inset_0_1px_0_rgba(255,255,255,0.95)]"
                  />
                )}
                <Icon className="w-[17px] h-[17px] relative z-10 shrink-0" />
                <span className="relative z-10 truncate max-w-full">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* MODAL DETAIL KACA AIR */}
      <AnimatePresence>
        {selectedItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedItem(null)}
            className="fixed inset-0 z-50 bg-[#021224]/55 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto"
            role="dialog"
            aria-modal="true"
            aria-label={selectedItem.title}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 8 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              className="glass-surface-strong rounded-[28px] w-full max-w-2xl overflow-hidden my-auto max-h-[90dvh] flex flex-col"
            >
              <div className="relative bg-sky-100/50 dark:bg-[#061f3d]/70 min-h-[190px] max-h-[48dvh] flex items-center justify-center overflow-hidden">
                {selectedItem.image_url && isSafeUrl(selectedItem.image_url) ? (
                  isPdfUrl(selectedItem.image_url) ? (
                    <div className="py-12 px-6 flex flex-col items-center gap-3 text-[#0284C7] dark:text-cyan-300">
                      <FileText className="w-12 h-12" />
                      <a
                        href={selectedItem.image_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="glass-btn-primary inline-flex items-center gap-2 rounded-full h-10 px-5 text-xs font-semibold text-white"
                      >
                        <span>Buka Dokumen PDF</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  ) : (
                    <img
                      src={selectedItem.image_url}
                      alt={selectedItem.title}
                      className="w-full max-h-[48dvh] object-contain"
                    />
                  )
                ) : selectedItem.type === "certificate" ? (
                  <Award className="w-12 h-12 text-[#0284C7]/45" />
                ) : (
                  <Briefcase className="w-12 h-12 text-[#0284C7]/45" />
                )}

                <button
                  type="button"
                  onClick={() => setSelectedItem(null)}
                  className="absolute top-3 right-3 glass-pill w-9 h-9 rounded-full flex items-center justify-center text-[#062644] dark:text-sky-50 hover:scale-105 transition"
                  aria-label="Tutup detail"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-5 sm:p-6 overflow-y-auto flex flex-col gap-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-sky-500/15 text-[#0369A1] dark:bg-cyan-400/20 dark:text-cyan-200 border border-sky-400/25">
                    {selectedItem.type === "certificate"
                      ? `Sertifikat • ${selectedItem.category}`
                      : selectedItem.category}
                  </span>
                  {selectedItem.year && (
                    <span className="glass-pill px-2.5 py-0.5 rounded-full text-[11px] font-semibold">
                      {selectedItem.year}
                    </span>
                  )}
                  {selectedItem.is_featured && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-300/90 text-[#062644]">
                      <Star className="w-3 h-3 fill-[#062644]" />
                      Unggulan
                    </span>
                  )}
                </div>

                <h3 className="text-xl sm:text-2xl font-extrabold text-[#062644] dark:text-white">
                  {selectedItem.title}
                </h3>

                {selectedItem.description && (
                  <p className="text-[13px] sm:text-sm leading-relaxed text-[#062644]/76 dark:text-sky-100/76 whitespace-pre-line">
                    {selectedItem.description}
                  </p>
                )}

                {(selectedItem.tags || []).length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {selectedItem.tags.map((tag) => (
                      <span
                        key={tag}
                        className="glass-pill px-3 py-1 rounded-full text-[11px] font-semibold"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-end gap-2 pt-3 border-t border-sky-900/10 dark:border-sky-100/12">
                  {selectedItem.image_url &&
                    isSafeUrl(selectedItem.image_url) &&
                    isPdfUrl(selectedItem.image_url) && (
                      <a
                        href={selectedItem.image_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="glass-pill inline-flex items-center gap-1.5 rounded-full h-10 px-5 text-xs font-semibold"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span>Buka PDF</span>
                      </a>
                    )}
                  {selectedItem.demo_url &&
                    isSafeUrl(selectedItem.demo_url) && (
                      <a
                        href={selectedItem.demo_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="glass-btn-primary inline-flex items-center gap-1.5 rounded-full h-10 px-5 text-xs font-semibold text-white"
                      >
                        <span>
                          {selectedItem.type === "certificate"
                            ? "Lihat Kredensial"
                            : "Buka Demo"}
                        </span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  <button
                    type="button"
                    onClick={() => setSelectedItem(null)}
                    className="glass-pill rounded-full h-10 px-5 text-xs font-semibold"
                  >
                    Tutup
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

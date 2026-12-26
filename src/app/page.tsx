import { RowDataPacket } from "mysql2";
import { db } from "@/lib/db";
import PortfolioClient from "@/components/PortfolioClient";
import type { Profile, Project, Skill } from "@/types/database";

export const dynamic = "force-dynamic";

function parseTags(raw: unknown): string[] {
  if (Array.isArray(raw)) return raw.map(String).filter(Boolean);
  if (typeof raw === "string") {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed.map(String).filter(Boolean);
    } catch {
      return raw
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
    }
  }
  return [];
}

export default async function HomePage() {
  const [[profileRows], [projectRows], [skillRows]] = await Promise.all([
    db.query<RowDataPacket[]>("SELECT * FROM profile LIMIT 1"),
    db.query<RowDataPacket[]>(
      "SELECT * FROM projects ORDER BY sort_order ASC, created_at DESC",
    ),
    db.query<RowDataPacket[]>("SELECT * FROM skills ORDER BY sort_order ASC"),
  ]);

  const rawProfile = profileRows[0];
  const profile: Profile | null = rawProfile
    ? {
        id: Number(rawProfile.id),
        name: String(rawProfile.name ?? ""),
        role: String(rawProfile.role ?? ""),
        description: String(rawProfile.description ?? ""),
        photo_url: String(rawProfile.photo_url ?? ""),
        cv_url: String(rawProfile.cv_url ?? ""),
        is_available: Boolean(rawProfile.is_available),
        years_exp: Number(rawProfile.years_exp ?? 0),
        projects_done: Number(rawProfile.projects_done ?? 0),
        clients: Number(rawProfile.clients ?? 0),
      }
    : null;

  const projects: Project[] = projectRows.map((p) => ({
    id: Number(p.id),
    type: p.type === "certificate" ? "certificate" : "project",
    title: String(p.title ?? ""),
    description: String(p.description ?? ""),
    image_url: String(p.image_url ?? ""),
    tags: parseTags(p.tags),
    category: String(
      p.category ?? (p.type === "certificate" ? "Sertifikat" : "Website"),
    ),
    year: String(p.year ?? ""),
    demo_url: String(p.demo_url ?? ""),
    is_featured: Boolean(p.is_featured),
    sort_order: Number(p.sort_order ?? 0),
  }));

  const skills: Skill[] = skillRows.map((s) => ({
    id: Number(s.id),
    name: String(s.name ?? ""),
    sort_order: Number(s.sort_order ?? 0),
  }));

  return (
    <PortfolioClient profile={profile} projects={projects} skills={skills} />
  );
}

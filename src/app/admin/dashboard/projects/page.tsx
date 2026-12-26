import { RowDataPacket } from "mysql2";
import { db } from "@/lib/db";
import ProjectsManager from "@/components/admin/ProjectsManager";
import type { Project } from "@/types/database";

export const dynamic = "force-dynamic";

function parseTags(raw: unknown): string[] {
  if (Array.isArray(raw)) return raw.map(String);
  if (typeof raw === "string") {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed.map(String);
    } catch {
      return raw
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
    }
  }
  return [];
}

export default async function AdminProjectsPage() {
  const [rows] = await db.query<RowDataPacket[]>(
    "SELECT * FROM projects ORDER BY sort_order ASC, id DESC",
  );

  const projects: Project[] = rows.map((row) => ({
    id: Number(row.id),
    type: row.type === "certificate" ? "certificate" : "project",
    title: String(row.title ?? ""),
    description: String(row.description ?? ""),
    image_url: String(row.image_url ?? ""),
    tags: parseTags(row.tags),
    category: String(row.category ?? "Website"),
    year: String(row.year ?? ""),
    demo_url: String(row.demo_url ?? ""),
    is_featured: Boolean(row.is_featured),
    sort_order: Number(row.sort_order ?? 0),
  }));

  return <ProjectsManager initialProjects={projects} />;
}

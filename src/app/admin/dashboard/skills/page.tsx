import { RowDataPacket } from "mysql2";
import { db } from "@/lib/db";
import SkillsManager from "@/components/admin/SkillsManager";
import type { Skill } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminSkillsPage() {
  const [rows] = await db.query<RowDataPacket[]>(
    "SELECT * FROM skills ORDER BY sort_order ASC, id ASC",
  );

  const skills: Skill[] = rows.map((row) => ({
    id: Number(row.id),
    name: String(row.name ?? ""),
    sort_order: Number(row.sort_order ?? 0),
  }));

  return <SkillsManager initialSkills={skills} />;
}

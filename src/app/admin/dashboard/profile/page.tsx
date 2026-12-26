import { RowDataPacket } from "mysql2";
import { db } from "@/lib/db";
import ProfileForm from "@/components/admin/ProfileForm";
import type { Profile } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminProfilePage() {
  const [rows] = await db.query<RowDataPacket[]>(
    "SELECT * FROM profile ORDER BY id ASC LIMIT 1",
  );

  const row = rows[0];
  const profile: Profile | null = row
    ? {
        id: Number(row.id),
        name: String(row.name ?? ""),
        role: String(row.role ?? ""),
        description: String(row.description ?? ""),
        photo_url: String(row.photo_url ?? ""),
        cv_url: String(row.cv_url ?? ""),
        is_available: Boolean(row.is_available),
        years_exp: Number(row.years_exp ?? 0),
        projects_done: Number(row.projects_done ?? 0),
        clients: Number(row.clients ?? 0),
      }
    : null;

  return <ProfileForm initialProfile={profile} />;
}

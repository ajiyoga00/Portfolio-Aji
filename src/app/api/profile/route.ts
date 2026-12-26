import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { isAuthenticated } from "@/lib/auth";

export async function PUT(req: Request) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = await req.json();
    if (body.id) {
      await db.execute(
        `UPDATE profile
         SET name=?, role=?, description=?, photo_url=?, cv_url=?, is_available=?, years_exp=?, projects_done=?, clients=?
         WHERE id=?`,
        [
          body.name || "",
          body.role || "",
          body.description || "",
          body.photo_url || "",
          body.cv_url || "",
          body.is_available ? 1 : 0,
          Number(body.years_exp) || 0,
          Number(body.projects_done) || 0,
          Number(body.clients) || 0,
          body.id,
        ],
      );
    } else {
      await db.execute(
        `INSERT INTO profile (name, role, description, photo_url, cv_url, is_available, years_exp, projects_done, clients)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          body.name || "",
          body.role || "",
          body.description || "",
          body.photo_url || "",
          body.cv_url || "",
          body.is_available ? 1 : 0,
          Number(body.years_exp) || 0,
          Number(body.projects_done) || 0,
          Number(body.clients) || 0,
        ],
      );
    }
    revalidatePath("/");
    revalidatePath("/admin/dashboard");
    revalidatePath("/admin/dashboard/profile");
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: "Gagal menyimpan profil" },
      { status: 500 },
    );
  }
}

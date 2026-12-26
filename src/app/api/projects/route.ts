import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { isAuthenticated } from "@/lib/auth";

export async function POST(req: Request) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = await req.json();
    const type = body.type === "certificate" ? "certificate" : "project";
    const tags = Array.isArray(body.tags) ? body.tags : [];

    await db.execute(
      `INSERT INTO projects (type, title, description, image_url, tags, category, year, demo_url, is_featured, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        type,
        body.title || "",
        body.description || "",
        body.image_url || "",
        JSON.stringify(tags),
        body.category || (type === "certificate" ? "Sertifikat" : "Website"),
        body.year || String(new Date().getFullYear()),
        body.demo_url || "",
        body.is_featured ? 1 : 0,
        Number(body.sort_order) || 0,
      ],
    );
    revalidatePath("/");
    revalidatePath("/admin/dashboard");
    revalidatePath("/admin/dashboard/projects");
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Gagal menambah data" }, { status: 500 });
  }
}

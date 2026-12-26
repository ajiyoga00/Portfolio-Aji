import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { isAuthenticated } from "@/lib/auth";

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const { id } = await params;
    const body = await req.json();
    const type = body.type === "certificate" ? "certificate" : "project";
    const tags = Array.isArray(body.tags) ? body.tags : [];

    await db.execute(
      `UPDATE projects
       SET type=?, title=?, description=?, image_url=?, tags=?, category=?, year=?, demo_url=?, is_featured=?, sort_order=?
       WHERE id=?`,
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
        id,
      ],
    );
    revalidatePath("/");
    revalidatePath("/admin/dashboard");
    revalidatePath("/admin/dashboard/projects");
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: "Gagal memperbarui data" },
      { status: 500 },
    );
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const { id } = await params;
    await db.execute("DELETE FROM projects WHERE id = ?", [id]);
    revalidatePath("/");
    revalidatePath("/admin/dashboard");
    revalidatePath("/admin/dashboard/projects");
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: "Gagal menghapus data" },
      { status: 500 },
    );
  }
}

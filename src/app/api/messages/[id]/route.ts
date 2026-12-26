import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { isAuthenticated } from "@/lib/auth";

export async function PATCH(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const { id } = await params;
    await db.execute("UPDATE messages SET is_read = 1 WHERE id = ?", [id]);
    revalidatePath("/admin/dashboard");
    revalidatePath("/admin/dashboard/messages");
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: "Kolom status baca tidak tersedia" },
      { status: 400 },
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
    await db.execute("DELETE FROM messages WHERE id = ?", [id]);
    revalidatePath("/admin/dashboard");
    revalidatePath("/admin/dashboard/messages");
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: "Gagal menghapus pesan" },
      { status: 500 },
    );
  }
}

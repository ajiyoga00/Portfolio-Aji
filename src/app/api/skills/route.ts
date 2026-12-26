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
    if (!body.name?.trim()) {
      return NextResponse.json(
        { error: "Nama keahlian wajib diisi" },
        { status: 400 },
      );
    }
    await db.execute("INSERT INTO skills (name, sort_order) VALUES (?, ?)", [
      body.name.trim(),
      Number(body.sort_order) || 0,
    ]);
    revalidatePath("/");
    revalidatePath("/admin/dashboard");
    revalidatePath("/admin/dashboard/skills");
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: "Gagal menambah keahlian" },
      { status: 500 },
    );
  }
}

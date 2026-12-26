import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    if (!body.name?.trim() || !body.email?.trim() || !body.message?.trim()) {
      return NextResponse.json(
        { error: "Data tidak lengkap" },
        { status: 400 },
      );
    }
    await db.execute(
      "INSERT INTO messages (name, email, message) VALUES (?, ?, ?)",
      [body.name.trim(), body.email.trim(), body.message.trim()],
    );
    revalidatePath("/admin/dashboard");
    revalidatePath("/admin/dashboard/messages");
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: "Gagal mengirim pesan" },
      { status: 500 },
    );
  }
}

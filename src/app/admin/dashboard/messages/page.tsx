import { RowDataPacket } from "mysql2";
import { db } from "@/lib/db";
import MessagesManager from "@/components/admin/MessagesManager";
import type { Message } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminMessagesPage() {
  const [rows] = await db.query<RowDataPacket[]>(
    "SELECT * FROM messages ORDER BY id DESC",
  );

  const messages: Message[] = rows.map((row) => ({
    id: Number(row.id),
    name: String(row.name ?? ""),
    email: String(row.email ?? ""),
    message: String(row.message ?? ""),
    ...(typeof row.is_read !== "undefined"
      ? { is_read: Boolean(row.is_read) }
      : {}),
    ...(row.created_at
      ? { created_at: new Date(row.created_at).toISOString() }
      : {}),
  }));

  return <MessagesManager initialMessages={messages} />;
}

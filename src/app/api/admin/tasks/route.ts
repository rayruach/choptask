import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { tasks, users } from "@/lib/schema";
import { isAdmin } from "@/lib/adminAuth";
import { sendTaskLive } from "@/lib/email";

export async function POST(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { taskId, action } = await req.json();
  if (!taskId || !action) return NextResponse.json({ error: "Missing fields" }, { status: 400 });

  const newStatus = action === "approve" ? "live" : action === "reject" ? "ended" : action === "end" ? "ended" : null;
  if (!newStatus) return NextResponse.json({ error: "Unknown action" }, { status: 400 });

  await db.update(tasks).set({ status: newStatus }).where(eq(tasks.id, Number(taskId)));

  // Email the sponsor when their task goes live
  if (action === "approve") {
    const rows = await db.select({ title: tasks.title, email: users.email, businessId: tasks.businessId })
      .from(tasks)
      .innerJoin(users, eq(tasks.businessId, users.id))
      .where(eq(tasks.id, Number(taskId)))
      .limit(1);
    if (rows[0]?.email) {
      await sendTaskLive(rows[0].email, rows[0].title).catch(() => {});
    }
  }

  return NextResponse.json({ ok: true, status: newStatus });
}

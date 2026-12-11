import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { submissions } from "@/lib/schema";
import { getSessionUser } from "@/lib/auth";

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser();
  if (!user || user.type !== "user") {
    return NextResponse.json({ error: "not_logged_in" }, { status: 401 });
  }

  const { id } = await params;
  const rows = await db.select().from(submissions).where(eq(submissions.id, Number(id))).limit(1);
  const sub = rows[0];
  if (!sub || sub.userId !== user.id) return NextResponse.json({ error: "Not found." }, { status: 404 });

  if (sub.status === "pending") {
    return NextResponse.json({ error: "The poster has not decided yet. Give them a little time." }, { status: 409 });
  }
  if (sub.status === "approved") {
    return NextResponse.json({ error: "This proof was already approved." }, { status: 409 });
  }
  if (sub.disputed === "yes") {
    return NextResponse.json({ error: "You already disputed this. ChopTask is reviewing it." }, { status: 409 });
  }

  await db.update(submissions).set({ disputed: "yes" }).where(eq(submissions.id, sub.id));
  return NextResponse.json({ ok: true, message: "Dispute opened. ChopTask will review the proof and can release your reward." });
}

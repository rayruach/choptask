import { NextResponse } from "next/server";
import { eq, desc } from "drizzle-orm";
import { db } from "@/lib/db";
import { tasks } from "@/lib/schema";

export async function GET() {
  const rows = await db.select().from(tasks).where(eq(tasks.status, "live")).orderBy(desc(tasks.createdAt));
  return NextResponse.json({
    tasks: rows.map((t) => ({
      id: t.id, kind: t.kind, type: t.type, emoji: t.emoji, title: t.title,
      sponsor: t.sponsor, left: t.mealsLeft, mins: t.minutes, steps: t.steps,
      location: t.location,
    })),
  });
}

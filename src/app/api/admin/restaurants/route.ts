import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { restaurants } from "@/lib/schema";
import { isAdmin } from "@/lib/adminAuth";

export async function POST(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { restId, action } = await req.json();
  if (!restId || !action) return NextResponse.json({ error: "Missing fields" }, { status: 400 });

  const newStatus = action === "verify" ? "verified" : action === "reject" ? "removed" : null;
  if (!newStatus) return NextResponse.json({ error: "Unknown action" }, { status: 400 });

  await db.update(restaurants).set({ status: newStatus }).where(eq(restaurants.id, Number(restId)));
  return NextResponse.json({ ok: true, status: newStatus });
}

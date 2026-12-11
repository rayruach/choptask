import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { users } from "@/lib/schema";
import { createSession } from "@/lib/auth";

const emailOk = (e: string) => /^\S+@\S+\.\S+$/.test(e);

export async function POST(req: Request) {
  const { email: rawEmail, businessName, password } = await req.json();
  const email = String(rawEmail || "").trim().toLowerCase();
  if (!emailOk(email) || !businessName || (password || "").length < 6) {
    return NextResponse.json({ error: "Enter your business email, business name and a password of 6 or more characters." }, { status: 400 });
  }
  const existing = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
  if (existing.length) return NextResponse.json({ error: "This email already has an account. Log in instead." }, { status: 409 });
  const rows = await db.insert(users).values({
    type: "user", name: businessName, email, passwordHash: await bcrypt.hash(password, 10),
  }).returning({ id: users.id, type: users.type, name: users.name });
  await createSession(rows[0]);
  return NextResponse.json({ ok: true, type: "business", name: rows[0].name });
}

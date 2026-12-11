import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { users } from "@/lib/schema";
import { createSession } from "@/lib/auth";
import { normalizePhone, phoneOk } from "@/lib/phone";

export async function POST(req: Request) {
  try {
    const { name, phone: rawPhone, password } = await req.json();
    const phone = normalizePhone(String(rawPhone || "").replace(/\s/g, ""));
    if (!name || !phoneOk(phone) || (password || "").length < 6) {
      return NextResponse.json({ error: "Enter your name, a valid phone number and a password of 6 or more characters." }, { status: 400 });
    }
    const existing = await db.select({ id: users.id }).from(users).where(eq(users.phone, phone)).limit(1);
    if (existing.length) return NextResponse.json({ error: "This phone number already has an account. Log in instead." }, { status: 409 });
    const rows = await db.insert(users).values({
      type: "user", name, phone, passwordHash: await bcrypt.hash(password, 10),
    }).returning({ id: users.id, type: users.type, name: users.name });
    await createSession(rows[0]);
    return NextResponse.json({ ok: true, type: "user", name: rows[0].name });
  } catch (err) {
    console.error("Signup error:", err);
    return NextResponse.json({ error: "Could not connect. Check your network and try again." }, { status: 500 });
  }
}

import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { users } from "@/lib/schema";
import { createSession } from "@/lib/auth";
import { rateLimit, getIp } from "@/lib/rateLimit";
import { normalizePhone, phoneOk } from "@/lib/phone";

const emailOk = (e: string) => /^\S+@\S+\.\S+$/.test(e);

export async function POST(req: Request) {
  try {
    const ip = getIp(req);
    const rl = rateLimit(`login:${ip}`, 5, 60_000);
    if (!rl.ok) {
      return NextResponse.json(
        { error: `Too many attempts. Try again in ${rl.retryAfter} seconds.` },
        { status: 429 },
      );
    }

    const { id, password } = await req.json();
    const raw = String(id || "").replace(/\s/g, "");
    const isEmail = emailOk(raw);
    const phone = isEmail ? raw : normalizePhone(raw);
    const clean = isEmail ? raw.toLowerCase() : phone;

    if ((!isEmail && !phoneOk(phone)) || !password) {
      return NextResponse.json({ error: "Enter your phone number or email and your password." }, { status: 400 });
    }

    const rows = isEmail
      ? await db.select().from(users).where(eq(users.email, clean)).limit(1)
      : await db.select().from(users).where(eq(users.phone, clean)).limit(1);
    const user = rows[0];
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return NextResponse.json({ error: "Wrong details. Check your phone or email and password." }, { status: 401 });
    }

    await createSession(user);
    return NextResponse.json({ ok: true, type: user.type, name: user.name });
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json({ error: "Could not connect. Check your network and try again." }, { status: 500 });
  }
}

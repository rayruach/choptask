import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { users } from "@/lib/schema";
import { getSessionUser } from "@/lib/auth";

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "not_logged_in" }, { status: 401 });

  const { action, email, currentPassword, newPassword } = await req.json();

  if (action === "email") {
    if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
      return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
    }
    const existing = await db.select({ id: users.id }).from(users)
      .where(eq(users.email, email.toLowerCase().trim())).limit(1);
    if (existing.length && existing[0].id !== user.id) {
      return NextResponse.json({ error: "This email is already in use." }, { status: 409 });
    }
    await db.update(users)
      .set({ email: email.toLowerCase().trim() })
      .where(eq(users.id, user.id));
    return NextResponse.json({ ok: true, message: "Email saved. You can now log in with it." });
  }

  if (action === "password") {
    if (!currentPassword || !newPassword || newPassword.length < 6) {
      return NextResponse.json({ error: "Enter your current password and a new one of 6 or more characters." }, { status: 400 });
    }
    const rows = await db.select({ passwordHash: users.passwordHash }).from(users)
      .where(eq(users.id, user.id)).limit(1);
    const match = await bcrypt.compare(currentPassword, rows[0].passwordHash);
    if (!match) return NextResponse.json({ error: "Current password is wrong." }, { status: 401 });
    await db.update(users)
      .set({ passwordHash: await bcrypt.hash(newPassword, 10) })
      .where(eq(users.id, user.id));
    return NextResponse.json({ ok: true, message: "Password changed." });
  }

  return NextResponse.json({ error: "Unknown action." }, { status: 400 });
}

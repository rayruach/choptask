import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { eq, and, gt } from "drizzle-orm";
import { db } from "@/lib/db";
import { users } from "@/lib/schema";

export async function POST(req: Request) {
  const { token, password } = await req.json();
  if (!token || (password || "").length < 6) {
    return NextResponse.json({ error: "Enter a new password of 6 or more characters." }, { status: 400 });
  }

  const rows = await db.select().from(users)
    .where(and(
      eq(users.passwordResetToken, String(token)),
      gt(users.passwordResetExpiry, new Date()),
    )).limit(1);

  const user = rows[0];
  if (!user) {
    return NextResponse.json({ error: "This reset link is invalid or has expired." }, { status: 400 });
  }

  await db.update(users).set({
    passwordHash: await bcrypt.hash(password, 10),
    passwordResetToken: null,
    passwordResetExpiry: null,
  }).where(eq(users.id, user.id));

  return NextResponse.json({ ok: true });
}

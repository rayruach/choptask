import { NextResponse } from "next/server";
import { eq, or } from "drizzle-orm";
import { db } from "@/lib/db";
import { users } from "@/lib/schema";
import { sendPasswordReset } from "@/lib/email";
import { rateLimit, getIp } from "@/lib/rateLimit";

export async function POST(req: Request) {
  const ip = getIp(req);
  const rl = rateLimit(`forgot:${ip}`, 3, 60_000);
  if (!rl.ok) {
    return NextResponse.json({ error: "Too many attempts. Try again shortly." }, { status: 429 });
  }

  const { id } = await req.json(); // phone or email
  const clean = String(id || "").replace(/\s/g, "").toLowerCase();
  if (!clean) return NextResponse.json({ error: "Enter your email or phone number." }, { status: 400 });

  const rows = await db.select().from(users)
    .where(or(eq(users.email, clean), eq(users.phone, clean)))
    .limit(1);
  const user = rows[0];

  // Always respond OK so attackers can't probe which accounts exist
  if (user?.email) {
    const token = crypto.randomUUID().replace(/-/g, "");
    const expiry = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
    await db.update(users)
      .set({ passwordResetToken: token, passwordResetExpiry: expiry })
      .where(eq(users.id, user.id));
    await sendPasswordReset(user.email, token).catch(() => {});
  }

  return NextResponse.json({ ok: true, message: "If that account exists, we have sent a reset link to its email." });
}

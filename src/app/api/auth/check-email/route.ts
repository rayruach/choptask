import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { users } from "@/lib/schema";
import { rateLimit, getIp } from "@/lib/rateLimit";

export async function POST(req: Request) {
  try {
    const ip = getIp(req);
    const rl = rateLimit(`checkemail:${ip}`, 20, 60_000);
    if (!rl.ok) {
      return NextResponse.json({ error: "Too many checks. Wait a minute." }, { status: 429 });
    }
    const { email: rawEmail } = await req.json();
    const email = String(rawEmail || "").trim().toLowerCase();
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      return NextResponse.json({ error: "invalid" }, { status: 400 });
    }
    const rows = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
    return NextResponse.json({ exists: rows.length > 0, type: rows.length ? "business" : null });
  } catch (err) {
    console.error("Check-email error:", err);
    return NextResponse.json({ error: "Could not connect. Check your network and try again." }, { status: 500 });
  }
}

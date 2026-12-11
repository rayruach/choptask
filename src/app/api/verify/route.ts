import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { rewards } from "@/lib/schema";

// Restaurant code check. A code is valid once and expires 7 days after issue.
export async function POST(req: Request) {
  const { code } = await req.json();
  const clean = String(code || "").trim().toUpperCase();
  if (!/^CHOP-[A-Z0-9]{4}$/.test(clean)) {
    return NextResponse.json({ error: "Enter the full code, like CHOP-7K2Q." }, { status: 400 });
  }
  const rows = await db.select().from(rewards)
    .where(and(eq(rewards.code, clean), eq(rewards.status, "ticket"))).limit(1);
  const reward = rows[0];
  if (!reward) return NextResponse.json({ valid: false, message: "This code is not valid. Check it and try again." });

  const ageDays = (Date.now() - reward.createdAt.getTime()) / 86400000;
  if (ageDays > 7) {
    return NextResponse.json({ valid: false, message: "This code has expired." });
  }
  await db.update(rewards).set({ status: "redeemed" }).where(eq(rewards.id, reward.id));
  return NextResponse.json({
    valid: true,
    message: "Valid. Serve the meal and enjoy!",
    meal: reward.taskTitle,
  });
}

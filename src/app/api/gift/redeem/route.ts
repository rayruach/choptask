import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { giftMeals } from "@/lib/schema";

// Called by restaurant staff to redeem a gift code
export async function POST(req: Request) {
  const { code } = await req.json();
  const clean = String(code || "").trim().toUpperCase();
  if (!/^GIFT-[A-Z0-9]{6}$/.test(clean)) {
    return NextResponse.json({ error: "Enter the full gift code, like GIFT-7K2QAB." }, { status: 400 });
  }

  const rows = await db.select().from(giftMeals).where(eq(giftMeals.code, clean)).limit(1);
  const gift = rows[0];
  if (!gift) return NextResponse.json({ valid: false, message: "This code is not valid." });

  if (gift.status === "redeemed") {
    return NextResponse.json({ valid: false, message: "This gift has already been redeemed." });
  }
  if (gift.status !== "active") {
    return NextResponse.json({ valid: false, message: "This gift is not active yet." });
  }
  if (gift.expiresAt && new Date() > gift.expiresAt) {
    return NextResponse.json({ valid: false, message: "This gift has expired." });
  }

  await db.update(giftMeals)
    .set({ status: "redeemed", redeemedAt: new Date() })
    .where(eq(giftMeals.id, gift.id));

  return NextResponse.json({
    valid: true,
    message: "Valid. Serve the meal!",
    meal: gift.mealName,
    from: gift.senderName,
    for: gift.recipientHint || "their guest",
  });
}

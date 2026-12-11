import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { giftMeals } from "@/lib/schema";
import { verifyWebhookSignature } from "@/lib/paystack";

export async function POST(req: Request) {
  const rawBody = await req.text();
  const signature = req.headers.get("x-paystack-signature") || "";
  if (!verifyWebhookSignature(rawBody, signature)) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  const event = JSON.parse(rawBody);
  if (event.event === "charge.success") {
    const ref = event.data?.reference;
    if (!ref) return NextResponse.json({ ok: true });
    const rows = await db.select().from(giftMeals).where(eq(giftMeals.paystackReference, ref)).limit(1);
    const gift = rows[0];
    if (gift && gift.status === "awaiting_payment") {
      await db.update(giftMeals)
        .set({ status: "active", paidAt: new Date() })
        .where(eq(giftMeals.id, gift.id));
    }
  }
  return NextResponse.json({ ok: true });
}

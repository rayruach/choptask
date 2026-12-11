import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { giftMeals } from "@/lib/schema";
import { verifyPayment } from "@/lib/paystack";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const ref = searchParams.get("ref") || searchParams.get("reference");
  const appUrl = process.env.APP_URL || "http://localhost:3000";

  if (!ref) return NextResponse.redirect(new URL("/gift?status=failed", appUrl));

  try {
    const payment = await verifyPayment(ref);
    if (payment.status !== "success") {
      return NextResponse.redirect(new URL("/gift?status=failed", appUrl));
    }

    const rows = await db.select().from(giftMeals).where(eq(giftMeals.paystackReference, ref)).limit(1);
    const gift = rows[0];
    if (!gift) return NextResponse.redirect(new URL("/gift?status=failed", appUrl));

    if (gift.status === "awaiting_payment") {
      await db.update(giftMeals)
        .set({ status: "active", paidAt: new Date() })
        .where(eq(giftMeals.id, gift.id));
    }

    return NextResponse.redirect(new URL(`/gift/sent?code=${gift.code}`, appUrl));
  } catch {
    return NextResponse.redirect(new URL("/gift?status=failed", appUrl));
  }
}

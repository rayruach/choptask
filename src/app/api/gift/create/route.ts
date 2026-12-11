import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { giftMeals, restaurants } from "@/lib/schema";
import { getSessionUser } from "@/lib/auth";
import { initializePayment } from "@/lib/paystack";
import { platformFee } from "@/lib/constants";

function giftCode() {
  return "GIFT-" + Math.random().toString(36).slice(2, 8).toUpperCase();
}

export async function POST(req: Request) {
  try {
    const user = await getSessionUser();
    const {
      restaurantId, mealName, mealValue,
      senderName, senderPhone,
      message, recipientHint,
    } = await req.json();

    if (!restaurantId || !mealName || !mealValue || !senderName) {
      return NextResponse.json({ error: "Fill all required fields." }, { status: 400 });
    }
    if (mealValue < 500) {
      return NextResponse.json({ error: "Minimum meal value is \u20A6500." }, { status: 400 });
    }

    const restRows = await db.select().from(restaurants).where(eq(restaurants.id, Number(restaurantId))).limit(1);
    const rest = restRows[0];
    if (!rest) return NextResponse.json({ error: "Restaurant not found." }, { status: 404 });

    const fee = platformFee(mealValue);
    const totalNaira = mealValue + fee;
    const totalKobo = totalNaira * 100;
    const payRef = `GIFT-PAY-${Date.now()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
    const code = giftCode();

    const appUrl = process.env.APP_URL || "http://localhost:3000";
    const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 days

    const gift = await db.insert(giftMeals).values({
      code,
      senderId: user?.id ?? null,
      senderName: String(senderName).slice(0, 80),
      senderPhone: senderPhone || null,
      restaurantId: rest.id,
      restaurantName: rest.name,
      mealName: String(mealName).slice(0, 120),
      mealValue: Number(mealValue),
      message: message ? String(message).slice(0, 300) : null,
      recipientHint: recipientHint ? String(recipientHint).slice(0, 80) : null,
      paystackReference: payRef,
      status: "awaiting_payment",
      expiresAt,
    }).returning({ id: giftMeals.id, code: giftMeals.code });

    const payerEmail = user?.email
      || (senderPhone ? `${senderPhone.replace(/\D/g, "")}@choptask.gift` : "gift@choptask.ng");

    const payment = await initializePayment({
      email: payerEmail,
      amountKobo: totalKobo,
      reference: payRef,
      callbackUrl: `${appUrl}/api/gift/verify?ref=${payRef}`,
      metadata: { giftId: gift[0].id, code, type: "gift_meal" },
    });

    return NextResponse.json({
      ok: true,
      giftId: gift[0].id,
      code,
      paymentUrl: payment.authorization_url,
      totalNaira,
    });
  } catch (err) {
    console.error("Gift create error:", err);
    return NextResponse.json({ error: "Something went wrong. Try again." }, { status: 500 });
  }
}

import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { tasks } from "@/lib/schema";
import { verifyPayment } from "@/lib/paystack";
import { sendPaymentConfirmed } from "@/lib/email";
import { db as _db } from "@/lib/db";
import { users } from "@/lib/schema";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const ref = searchParams.get("ref") || searchParams.get("reference");
  const appUrl = process.env.APP_URL || "http://localhost:3000";

  if (!ref) return NextResponse.redirect(new URL("/dashboard?payment=failed", appUrl));

  try {
    const payment = await verifyPayment(ref);
    if (payment.status !== "success") {
      return NextResponse.redirect(new URL("/dashboard?payment=failed", appUrl));
    }

    const meta = payment.metadata as Record<string, unknown>;

    // Idempotency check — don't create duplicate tasks if verify is called twice
    const existing = await db.select({ id: tasks.id })
      .from(tasks).where(eq(tasks.paystackReference, ref)).limit(1);

    if (!existing.length && meta.type === "task_payment") {
      await createTaskFromMeta(meta, ref);
    }

    // Email the poster
    if (meta.posterId) {
      const bizRows = await _db.select({ email: users.email })
        .from(users).where(eq(users.id, Number(meta.posterId))).limit(1);
      if (bizRows[0]?.email) {
        await sendPaymentConfirmed(
          bizRows[0].email,
          String(meta.title || meta.eventName || "your task"),
          payment.amount / 100,
        ).catch(() => {});
      }
    }

    return NextResponse.redirect(new URL("/dashboard?payment=success", appUrl));
  } catch (err) {
    console.error("Payment verify error:", err);
    return NextResponse.redirect(new URL("/dashboard?payment=failed", appUrl));
  }
}

export async function createTaskFromMeta(meta: Record<string, unknown>, payRef: string) {
  await db.insert(tasks).values({
    businessId: Number(meta.posterId),
    kind: String(meta.taskKind),
    type: String(meta.taskType),
    emoji: String(meta.taskEmoji),
    title: String(meta.title || meta.eventName || "").slice(0, 120),
    sponsor: String(meta.posterName),
    steps: String(meta.steps || ""),
    location: meta.location ? String(meta.location) : null,
    minutes: Number(meta.minutes) || 5,
    mealsTotal: Number(meta.mealsTotal),
    mealsLeft: Number(meta.mealsTotal),
    rewardPerPerson: Number(meta.reward),
    reference: String(meta.taskRef),
    paystackReference: payRef,
    paidAt: new Date(),
    isFree: meta.isFree ? "yes" : "no",
    eventName: meta.eventName ? String(meta.eventName) : null,
    freeMealRestaurant: meta.freeMealRestaurant ? String(meta.freeMealRestaurant) : null,
    donorMessage: meta.donorMessage ? String(meta.donorMessage) : null,
    status: "pending",
  });
}

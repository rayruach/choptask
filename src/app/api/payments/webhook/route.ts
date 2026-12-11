import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { tasks, users } from "@/lib/schema";
import { verifyWebhookSignature } from "@/lib/paystack";
import { sendPaymentConfirmed } from "@/lib/email";
import { createTaskFromMeta } from "../verify/route";

export async function POST(req: Request) {
  const rawBody = await req.text();
  const signature = req.headers.get("x-paystack-signature") || "";

  if (!verifyWebhookSignature(rawBody, signature)) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  const event = JSON.parse(rawBody);

  if (event.event === "charge.success") {
    const ref = event.data?.reference;
    const meta = event.data?.metadata as Record<string, unknown> | undefined;

    if (!ref || !meta) return NextResponse.json({ ok: true });

    // Only handle task payments here (gift payments have their own webhook)
    if (meta.type !== "task_payment") return NextResponse.json({ ok: true });

    // Idempotency check
    const existing = await db.select({ id: tasks.id })
      .from(tasks).where(eq(tasks.paystackReference, ref)).limit(1);

    if (!existing.length) {
      await createTaskFromMeta(meta, ref);

      // Email the poster
      if (meta.posterId) {
        const bizRows = await db.select({ email: users.email })
          .from(users).where(eq(users.id, Number(meta.posterId))).limit(1);
        if (bizRows[0]?.email) {
          await sendPaymentConfirmed(
            bizRows[0].email,
            String(meta.title || meta.eventName || "your task"),
            event.data.amount / 100,
          ).catch(() => {});
        }
      }
    }
  }

  return NextResponse.json({ ok: true });
}

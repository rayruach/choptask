import { NextResponse } from "next/server";
import { eq, ilike } from "drizzle-orm";
import { db } from "@/lib/db";
import { users, rewards, submissions, tasks, restaurants } from "@/lib/schema";
import { getSessionUser } from "@/lib/auth";
import { cashPayout } from "@/lib/constants";
import { initiateTransfer, createTransferRecipient } from "@/lib/paystack";
import { sendCashPayout } from "@/lib/email";

async function getRewardValue(submissionId: number) {
  const rows = await db.select({ rewardPerPerson: tasks.rewardPerPerson })
    .from(submissions).innerJoin(tasks, eq(submissions.taskId, tasks.id))
    .where(eq(submissions.id, submissionId)).limit(1);
  return rows[0]?.rewardPerPerson ?? 1500;
}

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "not_logged_in" }, { status: 401 });

  const { id } = await params;
  const { choice, restaurant, anyRestaurant } = await req.json();

  const rows = await db.select().from(rewards).where(eq(rewards.id, Number(id))).limit(1);
  const reward = rows[0];
  if (!reward || reward.userId !== user.id) return NextResponse.json({ error: "Not found." }, { status: 404 });
  if (reward.status !== "ready") return NextResponse.json({ error: "You already used this reward." }, { status: 409 });

  const rewardValue = await getRewardValue(reward.submissionId);
  const cashAmount = cashPayout(rewardValue);

  // ── PARTNER RESTAURANT (CHOP code) ────────────────────────
  if (choice === "meal") {
    if (!restaurant) return NextResponse.json({ error: "Pick a restaurant." }, { status: 400 });
    const code = "CHOP-" + Math.random().toString(36).slice(2, 6).toUpperCase();
    await db.update(rewards).set({ status: "ticket", code, restaurant }).where(eq(rewards.id, reward.id));
    return NextResponse.json({ ok: true, choice: "meal", code, restaurant, rewardValue });
  }

  // ── ANY RESTAURANT (name search → bank transfer) ──────────
  if (choice === "anyRestaurant") {
    const { name, bankCode, bankName, accountNumber, accountName } = anyRestaurant || {};
    if (!name || !accountNumber || !accountName) {
      return NextResponse.json({ error: "Restaurant details incomplete." }, { status: 400 });
    }

    try {
      // Check if this restaurant is in our DB and has a saved recipient code
      const dbRest = await db.select().from(restaurants)
        .where(ilike(restaurants.name, `%${name}%`)).limit(1);

      let recipientCode: string;

      if (dbRest[0]?.paystackRecipientCode) {
        // Use saved recipient — no need to create a new one
        recipientCode = dbRest[0].paystackRecipientCode;
      } else {
        // Create a new transfer recipient
        const recipient = await createTransferRecipient({
          name: accountName,
          accountNumber,
          bankCode: bankCode || "000",
        });
        recipientCode = recipient.recipient_code;
      }

      const reference = `CT-REST-${Date.now()}-${reward.id}`;

      // Fire the transfer immediately
      const transfer = await initiateTransfer({
        amountKobo: rewardValue * 100,
        recipientCode,
        reason: `ChopTask meal: ${reward.taskTitle} — ${user.name}`,
        reference,
      });

      await db.update(rewards).set({
        status: "anyRestaurant",
        anyRestaurantName: name,
        anyRestaurantBank: bankName || null,
        anyRestaurantBankCode: bankCode || null,
        anyRestaurantAccountNumber: accountNumber,
        anyRestaurantAccountName: accountName,
        transferReference: reference,
        transferStatus: transfer.status,
      }).where(eq(rewards.id, reward.id));

      // Notify user
      const userRow = await db.select({ email: users.email }).from(users)
        .where(eq(users.id, user.id)).limit(1);
      if (userRow[0]?.email) {
        await sendCashPayout(userRow[0].email, rewardValue,
          `${name} (${accountName})`).catch(() => {});
      }

      return NextResponse.json({
        ok: true,
        choice: "anyRestaurant",
        restaurant: name,
        rewardValue,
        transferStatus: transfer.status,
        message: `\u20A6${rewardValue.toLocaleString("en-NG")} has been sent to ${name}. They will receive it within minutes. Go and enjoy your meal.`,
      });
    } catch (err) {
      console.error("Any restaurant transfer error:", err);
      return NextResponse.json({ error: "Transfer failed. Check the account details and try again." }, { status: 500 });
    }
  }

  // ── CASH TO OWN ACCOUNT ───────────────────────────────────
  if (choice === "cash") {
    const acctRows = await db.select().from(users).where(eq(users.id, user.id)).limit(1);
    const acct = acctRows[0];
    if (!acct?.bankNumber || !acct.bankName) {
      return NextResponse.json({ error: "no_bank" }, { status: 400 });
    }
    if (!acct.paystackRecipientCode) {
      return NextResponse.json({ error: "Your bank account could not be verified. Remove it and add it again." }, { status: 400 });
    }
    const to = `${acct.bankName} ending ${acct.bankNumber.slice(-4)}`;
    const reference = `CT-PAY-${Date.now()}-${reward.id}`;
    await initiateTransfer({
      amountKobo: cashAmount * 100,
      recipientCode: acct.paystackRecipientCode,
      reason: `ChopTask reward: ${reward.taskTitle}`,
      reference,
    });
    await db.update(rewards).set({ status: "cash", cashTo: to, transferReference: reference })
      .where(eq(rewards.id, reward.id));
    if (acct.email) await sendCashPayout(acct.email, cashAmount, to).catch(() => {});
    return NextResponse.json({ ok: true, choice: "cash", to, cashAmount });
  }

  return NextResponse.json({ error: "Choose a meal, any restaurant, or cash." }, { status: 400 });
}

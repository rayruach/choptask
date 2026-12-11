import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { restaurants, users } from "@/lib/schema";
import { getSessionUser } from "@/lib/auth";
import { createTransferRecipient } from "@/lib/paystack";

async function getRestaurantForUser(userId: number) {
  const userRow = await db.select({ phone: users.phone }).from(users)
    .where(eq(users.id, userId)).limit(1);
  if (!userRow[0]?.phone) return null;
  const rows = await db.select().from(restaurants)
    .where(eq(restaurants.phone, userRow[0].phone)).limit(1);
  return rows[0] || null;
}

// GET — return current bank details for the restaurant
export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "not_logged_in" }, { status: 401 });

  const rest = await getRestaurantForUser(user.id);
  if (!rest) return NextResponse.json({ error: "No restaurant linked to your account." }, { status: 404 });

  return NextResponse.json({
    bankName: rest.bankName,
    bankAccountNumber: rest.bankAccountNumber,
    bankAccountName: rest.bankAccountName,
    hasBank: !!(rest.paystackRecipientCode),
  });
}

// POST — save and verify restaurant bank account
export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "not_logged_in" }, { status: 401 });

  const { bankCode, bankName, accountNumber, accountName } = await req.json();
  if (!bankCode || !accountNumber || !accountName) {
    return NextResponse.json({ error: "Bank, account number and verified account name are required." }, { status: 400 });
  }

  const rest = await getRestaurantForUser(user.id);
  if (!rest) return NextResponse.json({ error: "No restaurant linked to your account." }, { status: 404 });

  try {
    // Create Paystack transfer recipient
    const recipient = await createTransferRecipient({
      name: accountName,
      accountNumber,
      bankCode,
    });

    await db.update(restaurants).set({
      bankName,
      bankCode,
      bankAccountNumber: accountNumber,
      bankAccountName: accountName,
      paystackRecipientCode: recipient.recipient_code,
    }).where(eq(restaurants.id, rest.id));

    return NextResponse.json({ ok: true, message: "Bank details saved and verified." });
  } catch (err) {
    console.error("Restaurant bank save error:", err);
    return NextResponse.json({ error: "Could not save bank details. Try again." }, { status: 500 });
  }
}

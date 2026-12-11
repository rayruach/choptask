import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { users } from "@/lib/schema";
import { getSessionUser } from "@/lib/auth";
import { createTransferRecipient, listBanks } from "@/lib/paystack";

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user || user.type !== "user") return NextResponse.json({ error: "Task-doer accounts only." }, { status: 401 });
  const { bank, number, name, bankCode } = await req.json();
  if (!bank || !/^\d{10}$/.test(String(number || "")) || !name) {
    return NextResponse.json({ error: "Enter a 10-digit account number and the account name." }, { status: 400 });
  }

  // Create Paystack transfer recipient
  let recipientCode: string | null = null;
  try {
    const recipient = await createTransferRecipient({
      name,
      accountNumber: String(number),
      bankCode: bankCode || "000", // fallback; front end sends real code
    });
    recipientCode = recipient.recipient_code;
  } catch {
    // Store bank details anyway; payout will fail until corrected
    console.error("Could not create Paystack recipient");
  }

  await db.update(users)
    .set({ bankName: bank, bankNumber: String(number), bankAccount: name, paystackRecipientCode: recipientCode })
    .where(eq(users.id, user.id));
  return NextResponse.json({ ok: true });
}

// GET - return list of banks for the front end selector
export async function GET() {
  const banks = await listBanks();
  return NextResponse.json({ banks: banks.map((b) => ({ name: b.name, code: b.code })) });
}

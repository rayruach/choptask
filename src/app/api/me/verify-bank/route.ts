import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { listBanks } from "@/lib/paystack";

// Verify a bank account number and return the account name from Paystack
export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "not_logged_in" }, { status: 401 });

  const { accountNumber, bankCode } = await req.json();
  if (!accountNumber || !bankCode) {
    return NextResponse.json({ error: "Account number and bank code required." }, { status: 400 });
  }
  if (!/^\d{10}$/.test(accountNumber)) {
    return NextResponse.json({ error: "Enter a 10-digit account number." }, { status: 400 });
  }

  try {
    const SECRET = process.env.PAYSTACK_SECRET_KEY!;
    const res = await fetch(
      `https://api.paystack.co/bank/resolve?account_number=${accountNumber}&bank_code=${bankCode}`,
      { headers: { Authorization: `Bearer ${SECRET}` } }
    );
    const data = await res.json();
    if (!res.ok || !data.data?.account_name) {
      return NextResponse.json({ error: "Could not verify this account. Check the number and bank." }, { status: 400 });
    }
    return NextResponse.json({ accountName: data.data.account_name });
  } catch {
    return NextResponse.json({ error: "Verification failed. Try again." }, { status: 500 });
  }
}

// GET — return Nigerian bank list
export async function GET() {
  try {
    const banks = await listBanks();
    return NextResponse.json({ banks: banks.map((b) => ({ name: b.name, code: b.code })) });
  } catch {
    return NextResponse.json({ banks: [] });
  }
}

const SECRET = process.env.PAYSTACK_SECRET_KEY!;
const BASE = "https://api.paystack.co";

async function ps(path: string, method = "GET", body?: object) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${SECRET}`,
      "Content-Type": "application/json",
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Paystack error");
  return data;
}

/** Initialize a payment - returns authorization_url and reference */
export async function initializePayment({
  email,
  amountKobo,
  reference,
  metadata,
  callbackUrl,
}: {
  email: string;
  amountKobo: number;
  reference: string;
  metadata?: object;
  callbackUrl: string;
}) {
  const data = await ps("/transaction/initialize", "POST", {
    email,
    amount: amountKobo,
    reference,
    callback_url: callbackUrl,
    metadata,
  });
  return data.data as { authorization_url: string; reference: string };
}

/** Verify a payment by reference */
export async function verifyPayment(reference: string) {
  const data = await ps(`/transaction/verify/${encodeURIComponent(reference)}`);
  return data.data as {
    status: string; // "success" | "failed" | "abandoned"
    amount: number; // kobo
    reference: string;
    metadata: Record<string, unknown>;
  };
}

/** Create a transfer recipient (bank account) */
export async function createTransferRecipient({
  name,
  accountNumber,
  bankCode,
}: {
  name: string;
  accountNumber: string;
  bankCode: string;
}) {
  const data = await ps("/transferrecipient", "POST", {
    type: "nuban",
    name,
    account_number: accountNumber,
    bank_code: bankCode,
    currency: "NGN",
  });
  return data.data as { recipient_code: string };
}

/** Initiate a transfer */
export async function initiateTransfer({
  amountKobo,
  recipientCode,
  reason,
  reference,
}: {
  amountKobo: number;
  recipientCode: string;
  reason: string;
  reference: string;
}) {
  const data = await ps("/transfer", "POST", {
    source: "balance",
    amount: amountKobo,
    recipient: recipientCode,
    reason,
    reference,
  });
  return data.data as { transfer_code: string; status: string };
}

/** List Nigerian banks */
export async function listBanks() {
  const data = await ps("/bank?currency=NGN&perPage=100");
  return data.data as { name: string; code: string }[];
}

/** Verify a webhook signature */
export function verifyWebhookSignature(body: string, signature: string): boolean {
  const crypto = require("crypto");
  const hash = crypto
    .createHmac("sha512", SECRET)
    .update(body)
    .digest("hex");
  return hash === signature;
}

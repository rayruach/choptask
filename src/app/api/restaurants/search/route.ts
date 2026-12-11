import { NextResponse } from "next/server";
import { ilike } from "drizzle-orm";
import { db } from "@/lib/db";
import { restaurants } from "@/lib/schema";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q") || "";
  if (q.length < 2) return NextResponse.json({ results: [] });

  const rows = await db.select({
    id: restaurants.id,
    name: restaurants.name,
    area: restaurants.area,
    city: restaurants.city,
    bankAccountName: restaurants.bankAccountName,
    bankAccountNumber: restaurants.bankAccountNumber,
    bankCode: restaurants.bankCode,
    bankName: restaurants.bankName,
    paystackRecipientCode: restaurants.paystackRecipientCode,
  }).from(restaurants)
    .where(ilike(restaurants.name, `%${q}%`))
    .limit(5);

  return NextResponse.json({
    results: rows.map((r) => ({
      name: r.name,
      area: r.area,
      city: r.city,
      hasBank: !!(r.paystackRecipientCode),
      bankAccountName: r.bankAccountName,
      bankAccountNumber: r.bankAccountNumber,
      bankCode: r.bankCode,
      bankName: r.bankName,
    })),
  });
}

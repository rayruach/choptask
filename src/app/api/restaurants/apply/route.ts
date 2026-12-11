import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { users, restaurants } from "@/lib/schema";
import { eq } from "drizzle-orm";

const phoneOk = (p: string) => /^\+?\d{10,14}$/.test(p);

export async function POST(req: Request) {
  const { name, restPhone, ownerPhone, password, city, area, address, cuisine, meal, hours, services } = await req.json();
  if (!name || !phoneOk(ownerPhone) || (password || "").length < 6 || !city || !area || !address || !meal) {
    return NextResponse.json({ error: "Fill every field, use a valid phone number and a password of 6 or more characters." }, { status: 400 });
  }
  const existing = await db.select({ id: users.id }).from(users).where(eq(users.phone, ownerPhone)).limit(1);
  if (existing.length) return NextResponse.json({ error: "This phone number already has an account." }, { status: 409 });

  await db.insert(users).values({
    type: "restaurant", name, phone: ownerPhone,
    passwordHash: await bcrypt.hash(password, 10),
  });
  await db.insert(restaurants).values({
    name, city, area, address,
    phone: restPhone || null,
    cuisine: cuisine || "Nigerian",
    meal,
    hours: hours || "Hours not set",
    emoji: "🍽️",
    services: Array.isArray(services) && services.length ? services.join(",") : "Dine-in",
    status: "pending",
  });
  return NextResponse.json({ ok: true });
}

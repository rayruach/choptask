import { NextResponse } from "next/server";
import { createAdminSession } from "@/lib/adminAuth";

export async function POST(req: Request) {
  const { pin } = await req.json();
  const correct = process.env.ADMIN_PIN || "choptask-admin-2026";
  if (pin !== correct) return NextResponse.json({ error: "Wrong PIN." }, { status: 401 });
  await createAdminSession();
  return NextResponse.json({ ok: true });
}

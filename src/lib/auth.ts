import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { users } from "@/lib/schema";

const secretStr = process.env.AUTH_SECRET || "dev-secret-change-me-in-production";
const secret = new TextEncoder().encode(secretStr);
export const SESSION_COOKIE = "choptask_session";

export type SessionUser = {
  id: number;
  type: "user" | "business";
  name: string;
  phone?: string | null;
  email?: string | null;
};

export async function createSession(user: { id: number; type: string; name: string }) {
  const token = await new SignJWT({ id: user.id, type: user.type, name: user.name })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(secret);
  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 7,
    path: "/",
  });
}

export async function destroySession() {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}

export async function getSessionUser(): Promise<SessionUser | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret);
    const rows = await db.select().from(users).where(eq(users.id, payload.id as number)).limit(1);
    const u = rows[0];
    if (!u) return null;
    return { id: u.id, type: u.type as "user" | "business", name: u.name, phone: u.phone, email: u.email };
  } catch {
    return null;
  }
}

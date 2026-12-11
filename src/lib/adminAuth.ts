import { cookies } from "next/headers";

const COOKIE = "ct_admin";
const PIN = process.env.ADMIN_PIN || "choptask-admin-2026";

export async function createAdminSession() {
  const store = await cookies();
  store.set(COOKIE, PIN, {
    httpOnly: true,
    sameSite: "lax",
    maxAge: 60 * 60 * 8, // 8 hours
    path: "/",
  });
}

export async function destroyAdminSession() {
  const store = await cookies();
  store.delete(COOKIE);
}

export async function requireAdmin(): Promise<true> {
  const store = await cookies();
  const val = store.get(COOKIE)?.value;
  if (val !== PIN) {
    // throw a redirect-like error that Next.js catches
    const { redirect } = await import("next/navigation");
    redirect("/admin/login");
  }
  return true;
}

export async function isAdmin(): Promise<boolean> {
  const store = await cookies();
  return store.get(COOKIE)?.value === PIN;
}

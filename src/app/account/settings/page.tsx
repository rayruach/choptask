import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import SettingsForm from "./SettingsForm";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login?next=/account/settings");
  return (
    <main className="wrap page" style={{ maxWidth: 520 }}>
      <h2>Account settings</h2>
      <p className="sub">Hi, {user.name}. Manage your login details here.</p>
      <SettingsForm
        currentEmail={user.email || ""}
        phone={user.phone || ""}
        name={user.name}
      />
    </main>
  );
}

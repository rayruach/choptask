"use client";
import { useRouter } from "next/navigation";

export default function AdminLogout() {
  const router = useRouter();
  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }
  return (
    <button onClick={logout} style={{
      background: "none", border: "2px solid rgba(244,247,238,.3)", borderRadius: 10,
      color: "#F4F7EE", padding: "6px 14px", cursor: "pointer", fontWeight: 600, fontSize: ".88rem",
    }}>
      Log out
    </button>
  );
}

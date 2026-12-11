"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function AdminRestActions({ restId, status }: { restId: number; status: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState("");

  async function act(action: string) {
    setBusy(action);
    await fetch("/api/admin/restaurants", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ restId, action }),
    });
    setBusy("");
    router.refresh();
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8, minWidth: 140 }}>
      {status === "pending" && (
        <>
          <button onClick={() => act("verify")} disabled={!!busy}
            style={{ background: "#0A3B2C", color: "#F4F7EE", border: "none", borderRadius: 10, padding: "8px 14px", fontWeight: 700, fontSize: ".88rem", cursor: "pointer" }}>
            {busy === "verify" ? "…" : "✓ Verify"}
          </button>
          <button onClick={() => act("reject")} disabled={!!busy}
            style={{ background: "transparent", color: "#B3261E", border: "2px solid #B3261E", borderRadius: 10, padding: "8px 14px", fontWeight: 700, fontSize: ".88rem", cursor: "pointer" }}>
            {busy === "reject" ? "…" : "✕ Remove"}
          </button>
        </>
      )}
      {status === "verified" && (
        <button onClick={() => act("reject")} disabled={!!busy}
          style={{ background: "transparent", color: "#B3261E", border: "2px solid #B3261E", borderRadius: 10, padding: "8px 14px", fontWeight: 700, fontSize: ".88rem", cursor: "pointer" }}>
          {busy === "reject" ? "…" : "Remove"}
        </button>
      )}
    </div>
  );
}

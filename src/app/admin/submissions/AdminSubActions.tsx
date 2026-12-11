"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function AdminSubActions({
  subId, status, disputed = "no",
}: {
  subId: number; status: string; disputed?: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState("");

  async function act(decision: "approved" | "rejected") {
    setBusy(decision);
    await fetch("/api/admin/submissions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ subId, decision }),
    });
    setBusy("");
    router.refresh();
  }

  // Disputed items: admin is the judge
  if (disputed === "yes") {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 8, minWidth: 170 }}>
        <span style={{ fontSize: ".8rem", fontWeight: 700, color: "#B3261E" }}>⚠ DISPUTED</span>
        <button onClick={() => act("approved")} disabled={!!busy}
          style={{ background: "#0A3B2C", color: "#F4F7EE", border: "none", borderRadius: 10, padding: "8px 12px", fontWeight: 700, fontSize: ".85rem", cursor: "pointer" }}>
          {busy === "approved" ? "…" : "✓ Rule for doer - release reward"}
        </button>
        <button onClick={() => act("rejected")} disabled={!!busy}
          style={{ background: "transparent", color: "#B3261E", border: "2px solid #B3261E", borderRadius: 10, padding: "8px 12px", fontWeight: 700, fontSize: ".85rem", cursor: "pointer" }}>
          {busy === "rejected" ? "…" : "✕ Uphold rejection"}
        </button>
      </div>
    );
  }

  if (status !== "pending") {
    return (
      <span style={{
        padding: "4px 12px", borderRadius: 99, fontSize: ".82rem", fontWeight: 700,
        background: status === "approved" ? "#BFE5CD" : "#FFC2BC",
        color: status === "approved" ? "#0A3B2C" : "#B3261E",
      }}>
        {status}
      </span>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8, minWidth: 150 }}>
      <button onClick={() => act("approved")} disabled={!!busy}
        style={{ background: "#0A3B2C", color: "#F4F7EE", border: "none", borderRadius: 10, padding: "8px 14px", fontWeight: 700, fontSize: ".88rem", cursor: "pointer" }}>
        {busy === "approved" ? "…" : "✓ Approve"}
      </button>
      <button onClick={() => act("rejected")} disabled={!!busy}
        style={{ background: "transparent", color: "#B3261E", border: "2px solid #B3261E", borderRadius: 10, padding: "8px 14px", fontWeight: 700, fontSize: ".88rem", cursor: "pointer" }}>
        {busy === "rejected" ? "…" : "✕ Reject"}
      </button>
    </div>
  );
}

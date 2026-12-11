"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function AdminTaskActions({ taskId, status }: { taskId: number; status: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState("");

  async function act(action: string) {
    setBusy(action);
    await fetch("/api/admin/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ taskId, action }),
    });
    setBusy("");
    router.refresh();
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8, minWidth: 160 }}>
      {status === "pending" && (
        <>
          <button
            onClick={() => act("approve")} disabled={!!busy}
            style={btnStyle("#0A3B2C", "#F4F7EE")}
          >
            {busy === "approve" ? "…" : "✓ Approve - go live"}
          </button>
          <button
            onClick={() => act("reject")} disabled={!!busy}
            style={btnStyle("transparent", "#B3261E", "2px solid #B3261E")}
          >
            {busy === "reject" ? "…" : "✕ Reject"}
          </button>
        </>
      )}
      {status === "live" && (
        <button
          onClick={() => act("end")} disabled={!!busy}
          style={btnStyle("transparent", "var(--text)", "2px solid var(--line)")}
        >
          {busy === "end" ? "…" : "End task"}
        </button>
      )}
      {status === "ended" && (
        <button
          onClick={() => act("approve")} disabled={!!busy}
          style={btnStyle("#0A3B2C", "#F4F7EE")}
        >
          {busy === "approve" ? "…" : "Reopen as live"}
        </button>
      )}
    </div>
  );
}

function btnStyle(bg: string, color: string, border = "none"): React.CSSProperties {
  return {
    background: bg, color, border, borderRadius: 10,
    padding: "8px 14px", fontWeight: 700, fontSize: ".88rem",
    cursor: "pointer", width: "100%",
  };
}

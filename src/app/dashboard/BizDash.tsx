"use client";
import { useState } from "react";
import Link from "next/link";

type Sub = {
  id: number; name: string; phone: string | null;
  proof: string; status: string; disputed: string;
  createdAt: string;
};
type Task = {
  id: number; title: string; type: string;
  meals: number; left: number; status: string;
  rewardPerPerson: number; fee: number;
  subs: Sub[];
};

const naira = (n: number) => "\u20A6" + n.toLocaleString("en-NG");

function isImageUrl(s: string) {
  return s.startsWith("http") && (
    s.includes("cloudinary") || s.includes(".jpg") || s.includes(".png") ||
    s.includes(".jpeg") || s.includes(".webp") || s.includes(".gif")
  );
}

function ProofDisplay({ proof }: { proof: string }) {
  // Proof may contain text + an attachment URL
  const urlMatch = proof.match(/(https?:\/\/\S+)/);
  const url = urlMatch?.[1] || null;
  const text = proof.replace(/Attachment:\s*https?:\/\/\S+/, "").trim();

  return (
    <div style={{ display: "grid", gap: 8 }}>
      {text && (
        <span style={{ fontSize: ".9rem", color: "var(--muted)", whiteSpace: "pre-wrap" }}>{text}</span>
      )}
      {url && isImageUrl(url) && (
        <a href={url} target="_blank" rel="noopener">
          <img
            src={url}
            alt="Proof"
            style={{
              maxWidth: "100%", maxHeight: 220, borderRadius: 10,
              objectFit: "cover", display: "block", border: "2px solid var(--line)",
            }}
          />
        </a>
      )}
      {url && !isImageUrl(url) && (
        <a href={url} target="_blank" rel="noopener" className="btn sm out" style={{ alignSelf: "flex-start", fontSize: ".85rem" }}>
          View attachment
        </a>
      )}
    </div>
  );
}

function StatusBadge({ status, disputed }: { status: string; disputed: string }) {
  const bg = status === "approved" ? "#BFE5CD"
    : status === "rejected" && disputed === "yes" ? "#FFE08A"
    : status === "rejected" ? "#FFC2BC"
    : "#F2F5EC";
  const color = status === "approved" ? "#0A3B2C"
    : status === "rejected" && disputed === "yes" ? "#14231C"
    : status === "rejected" ? "#B3261E"
    : "#566860";
  const label = status === "approved" ? "Approved"
    : status === "rejected" && disputed === "yes" ? "Disputed"
    : status === "rejected" ? "Rejected"
    : "Pending";
  return (
    <span style={{
      background: bg, color, borderRadius: 99,
      padding: "2px 10px", fontSize: ".8rem", fontWeight: 700,
      whiteSpace: "nowrap",
    }}>
      {label}
    </span>
  );
}

export default function BizDash({ name, email, tasks }: {
  name: string; email: string; tasks: Task[];
}) {
  const [busy, setBusy] = useState(0);
  const [expanded, setExpanded] = useState<number | null>(null);
  const [subTab, setSubTab] = useState<"pending" | "all">("pending");

  const totalSpend = tasks.reduce((a, t) => a + (t.meals * t.rewardPerPerson) + t.fee, 0);
  const mealsTotal = tasks.reduce((a, t) => a + t.meals, 0);
  const allPending = tasks.flatMap((t) => t.subs.filter((s) => s.status === "pending").map((s) => ({ ...s, taskTitle: t.title, taskReward: t.rewardPerPerson })));

  async function decide(subId: number, decision: "approved" | "rejected") {
    setBusy(subId);
    await fetch(`/api/business/submissions/${subId}/decision`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ decision }),
    });
    setBusy(0);
    window.location.reload();
  }

  return (
    <main className="wrap dash">
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12, marginBottom: 8 }}>
        <div>
          <h2 style={{ margin: 0 }}>Hi, {name}</h2>
          <p className="sub" style={{ margin: 0 }}>{email || ""}</p>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <a className="btn sm out" href="/account/settings">Settings</a>
          <button className="btn sm out" onClick={async () => { await fetch("/api/auth/logout", { method: "POST" }); window.location.href = "/"; }}>Log out</button>
        </div>
      </div>

      <div className="dg">

        {/* Pending proofs */}
        <div className="dc wide">
          <div className="bh">
            <h3>
              Proof to review
              {allPending.length > 0 && (
                <span style={{ marginLeft: 8, background: "#E5352B", color: "#fff", borderRadius: 99, padding: "1px 8px", fontSize: ".8rem", fontWeight: 700 }}>
                  {allPending.length}
                </span>
              )}
            </h3>
            <Link className="btn sm dark" href="/post">Post another task</Link>
          </div>

          {allPending.length === 0 ? (
            <p className="empty">No proof waiting. When people complete your tasks, their submissions appear here.</p>
          ) : (
            <div style={{ display: "grid", gap: 16 }}>
              {allPending.map((s) => (
                <div key={s.id} style={{
                  background: "var(--bg)", borderRadius: 16, padding: 16,
                  display: "grid", gap: 12,
                }}>
                  {/* Who + when */}
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12, flexWrap: "wrap" }}>
                    <div>
                      <strong>{s.name}</strong>
                      {s.phone && (
                        <span style={{ marginLeft: 8, color: "var(--muted)", fontSize: ".88rem" }}>{s.phone}</span>
                      )}
                      <div style={{ fontSize: ".85rem", color: "var(--muted)", marginTop: 2 }}>
                        Task: {s.taskTitle} &middot; Reward: {naira(s.taskReward)}
                      </div>
                      <div style={{ fontSize: ".8rem", color: "var(--muted)" }}>
                        Submitted {new Date(s.createdAt).toLocaleDateString("en-NG", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                      </div>
                    </div>
                    {s.phone && (
                      <a
                        href={`https://wa.me/${s.phone.replace(/\D/g, "").replace(/^0/, "234")}`}
                        target="_blank" rel="noopener"
                        className="btn sm out"
                        style={{ fontSize: ".82rem" }}
                      >
                        WhatsApp
                      </a>
                    )}
                  </div>

                  {/* Proof */}
                  <ProofDisplay proof={s.proof} />

                  {/* Actions */}
                  <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                    <button
                      className="btn sm dark"
                      disabled={busy === s.id}
                      onClick={() => decide(s.id, "approved")}
                      style={{ flex: "1 1 140px" }}
                    >
                      {busy === s.id ? "..." : `Approve - release ${naira(s.taskReward)}`}
                    </button>
                    <button
                      className="btn sm out"
                      disabled={busy === s.id}
                      onClick={() => decide(s.id, "rejected")}
                      style={{ flex: "1 1 100px", color: "#B3261E", boxShadow: "inset 0 0 0 2px #B3261E" }}
                    >
                      {busy === s.id ? "..." : "Reject"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Task list with submission history */}
        <div className="dc wide">
          <div className="bh">
            <h3>Your tasks</h3>
          </div>
          <div className="bs">
            <div><b>{tasks.length}</b><span>tasks posted</span></div>
            <div><b>{mealsTotal}</b><span>rewards funded</span></div>
            <div><b>{naira(totalSpend)}</b><span>total spend</span></div>
          </div>

          {tasks.length === 0 ? (
            <p className="empty">No tasks yet. <Link className="lnk" href="/post">Post your first task</Link>.</p>
          ) : tasks.map((t) => {
            const approved = t.subs.filter((s) => s.status === "approved").length;
            const pending = t.subs.filter((s) => s.status === "pending").length;
            const rejected = t.subs.filter((s) => s.status === "rejected").length;
            const isExpanded = expanded === t.id;
            const displaySubs = isExpanded
              ? (subTab === "all" ? t.subs : t.subs.filter((s) => s.status !== "approved"))
              : [];

            return (
              <div key={t.id} style={{ marginBottom: 16 }}>
                {/* Task row */}
                <button
                  className="tkt"
                  style={{ cursor: "pointer", width: "100%", background: "none", border: "none", textAlign: "left", font: "inherit", padding: 0 }}
                  onClick={() => setExpanded(isExpanded ? null : t.id)}
                >
                  <div style={{ flex: 1 }}>
                    <b>{t.title}</b>
                    <span>
                      {t.type} &middot; {naira(t.rewardPerPerson)} per person &middot; {t.meals} rewards
                    </span>
                    <div className="bar"><i style={{ width: `${((t.meals - t.left) / t.meals) * 100}%` }} /></div>
                    <div style={{ display: "flex", gap: 12, fontSize: ".82rem", color: "var(--muted)", marginTop: 2 }}>
                      <span style={{ color: "#0A3B2C", fontWeight: 700 }}>{approved} approved</span>
                      {pending > 0 && <span style={{ color: "#E5352B", fontWeight: 700 }}>{pending} pending</span>}
                      {rejected > 0 && <span>{rejected} rejected</span>}
                    </div>
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 6, flexShrink: 0 }}>
                    <div className="cd">{t.status === "live" ? "Live" : t.status === "pending" ? "In review" : "Ended"}</div>
                    <span style={{ fontSize: ".8rem", color: "var(--muted)" }}>{isExpanded ? "Hide" : "Show submissions"}</span>
                  </div>
                </button>

                {/* Expanded submissions */}
                {isExpanded && t.subs.length > 0 && (
                  <div style={{ background: "var(--bg)", borderRadius: "0 0 14px 14px", padding: 16 }}>
                    <div style={{ display: "flex", gap: 8, marginBottom: 14 }}>
                      <button
                        className={`chip ${subTab === "pending" ? "on" : ""}`}
                        onClick={() => setSubTab("pending")}
                      >
                        Pending &amp; rejected ({t.subs.filter((s) => s.status !== "approved").length})
                      </button>
                      <button
                        className={`chip ${subTab === "all" ? "on" : ""}`}
                        onClick={() => setSubTab("all")}
                      >
                        All ({t.subs.length})
                      </button>
                    </div>

                    {displaySubs.length === 0 ? (
                      <p className="empty" style={{ margin: 0 }}>Nothing to show here.</p>
                    ) : displaySubs.map((s) => (
                      <div key={s.id} style={{
                        background: "var(--surface)", borderRadius: 12, padding: 14,
                        marginBottom: 12, display: "grid", gap: 10,
                      }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                          <div>
                            <strong>{s.name}</strong>
                            {s.phone && <span style={{ marginLeft: 8, color: "var(--muted)", fontSize: ".85rem" }}>{s.phone}</span>}
                            <div style={{ fontSize: ".8rem", color: "var(--muted)", marginTop: 2 }}>
                              {new Date(s.createdAt).toLocaleDateString("en-NG", { day: "numeric", month: "short", year: "numeric" })}
                            </div>
                          </div>
                          <StatusBadge status={s.status} disputed={s.disputed} />
                        </div>
                        <ProofDisplay proof={s.proof} />
                        {s.status === "pending" && (
                          <div style={{ display: "flex", gap: 8 }}>
                            <button className="btn sm dark" disabled={busy === s.id} onClick={() => decide(s.id, "approved")} style={{ flex: 1 }}>
                              {busy === s.id ? "..." : "Approve"}
                            </button>
                            <button className="btn sm out" disabled={busy === s.id} onClick={() => decide(s.id, "rejected")} style={{ flex: 1, color: "#B3261E", boxShadow: "inset 0 0 0 2px #B3261E" }}>
                              {busy === s.id ? "..." : "Reject"}
                            </button>
                          </div>
                        )}
                        {s.phone && s.status === "pending" && (
                          <a href={`https://wa.me/${s.phone.replace(/\D/g, "").replace(/^0/, "234")}`} target="_blank" rel="noopener" className="btn sm out" style={{ fontSize: ".82rem" }}>
                            WhatsApp doer
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                )}
                {isExpanded && t.subs.length === 0 && (
                  <div style={{ background: "var(--bg)", borderRadius: "0 0 14px 14px", padding: 16 }}>
                    <p className="empty" style={{ margin: 0 }}>Nobody has submitted proof yet.</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </main>
  );
}

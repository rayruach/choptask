import { requireAdmin } from "@/lib/adminAuth";
import { db } from "@/lib/db";
import { tasks, users } from "@/lib/schema";
import { desc, eq } from "drizzle-orm";
import AdminTaskActions from "./AdminTaskActions";

export default async function AdminTasksPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  await requireAdmin();
  const { tab = "pending" } = await searchParams;

  const status = tab === "live" ? "live" : tab === "ended" ? "ended" : "pending";

  const rows = await db
    .select({ task: tasks, bizName: users.name, bizEmail: users.email })
    .from(tasks)
    .innerJoin(users, eq(tasks.businessId, users.id))
    .where(eq(tasks.status, status))
    .orderBy(desc(tasks.createdAt));

  const tabs = ["pending", "live", "ended"];

  return (
    <>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <h2 style={{ margin: 0 }}>Tasks</h2>
      </div>
      <div style={{ display: "flex", gap: 8, marginBottom: 24 }}>
        {tabs.map((t) => (
          <a key={t} href={`/admin/tasks?tab=${t}`} style={{
            padding: "6px 18px", borderRadius: 99, fontWeight: 600, fontSize: ".9rem",
            background: tab === t ? "#0A3B2C" : "var(--surface)",
            color: tab === t ? "#F4F7EE" : "var(--text)",
            textDecoration: "none", boxShadow: "0 2px 0 var(--line)",
          }}>
            {t.charAt(0).toUpperCase() + t.slice(1)}
          </a>
        ))}
      </div>

      {rows.length === 0 ? (
        <p style={{ color: "var(--muted)" }}>No {status} tasks.</p>
      ) : (
        <div style={{ display: "grid", gap: 16 }}>
          {rows.map(({ task: t, bizName, bizEmail }) => (
            <div key={t.id} style={{
              background: "var(--surface)", borderRadius: 18, padding: 20,
              boxShadow: "0 2px 0 var(--line)",
            }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12, flexWrap: "wrap" }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", marginBottom: 6 }}>
                    <span style={{ fontSize: "1.3rem" }}>{t.emoji}</span>
                    <strong style={{ fontSize: "1.1rem" }}>{t.title}</strong>
                    <span style={{
                      background: t.status === "live" ? "#BFE5CD" : t.status === "pending" ? "#FFE08A" : "#e0e0e0",
                      borderRadius: 99, padding: "2px 10px", fontSize: ".8rem", fontWeight: 700,
                    }}>{t.status}</span>
                  </div>
                  <div style={{ color: "var(--muted)", fontSize: ".88rem", marginBottom: 4 }}>
                    {t.type} · {t.minutes} min · {t.mealsLeft}/{t.mealsTotal} meals left
                  </div>
                  <div style={{ color: "var(--muted)", fontSize: ".88rem", marginBottom: 8 }}>
                    Ref <b>{t.reference || `CHOP-T${String(t.id).padStart(5, "0")}`}</b> · Posted by <strong>{bizName}</strong> ({bizEmail}) · #{t.id}
                  </div>
                  <div style={{
                    background: "var(--bg)", borderRadius: 10, padding: "10px 14px",
                    fontSize: ".88rem", whiteSpace: "pre-wrap",
                  }}>
                    {t.steps}
                  </div>
                  {t.location && (
                    <div style={{ marginTop: 6, fontSize: ".88rem", color: "var(--muted)" }}>
                      📍 {t.location}
                    </div>
                  )}
                </div>
                <AdminTaskActions taskId={t.id} status={t.status} />
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}

import { requireAdmin } from "@/lib/adminAuth";
import { db } from "@/lib/db";
import { submissions, tasks, users } from "@/lib/schema";
import { desc, eq } from "drizzle-orm";
import AdminSubActions from "./AdminSubActions";

export default async function AdminSubmissionsPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  await requireAdmin();
  const { tab = "pending" } = await searchParams;
  const status = tab === "approved" ? "approved" : tab === "rejected" ? "rejected" : tab === "disputed" ? "rejected" : "pending";
  const disputedOnly = tab === "disputed";

  const rows = await db
    .select({
      sub: submissions,
      taskTitle: tasks.title,
      taskEmoji: tasks.emoji,
      taskSponsor: tasks.sponsor,
      doerName: users.name,
      doerPhone: users.phone,
    })
    .from(submissions)
    .innerJoin(tasks, eq(submissions.taskId, tasks.id))
    .innerJoin(users, eq(submissions.userId, users.id))
    .where(
      disputedOnly
        ? eq(submissions.disputed, "yes")
        : eq(submissions.status, status)
    )
    .orderBy(desc(submissions.createdAt));

  const tabs = ["pending", "disputed", "approved", "rejected"];

  return (
    <>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <h2 style={{ margin: 0 }}>Submissions</h2>
      </div>
      <div style={{ display: "flex", gap: 8, marginBottom: 24 }}>
        {tabs.map((t) => (
          <a key={t} href={`/admin/submissions?tab=${t}`} style={{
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
        <p style={{ color: "var(--muted)" }}>No {status} submissions.</p>
      ) : (
        <div style={{ display: "grid", gap: 14 }}>
          {rows.map(({ sub, taskTitle, taskEmoji, taskSponsor, doerName, doerPhone }) => (
            <div key={sub.id} style={{
              background: "var(--surface)", borderRadius: 18, padding: 20,
              boxShadow: "0 2px 0 var(--line)",
            }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12, flexWrap: "wrap" }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, marginBottom: 4 }}>
                    {taskEmoji} {taskTitle}
                    <span style={{ color: "var(--muted)", fontWeight: 400, fontSize: ".88rem" }}> · by {taskSponsor}</span>
                  </div>
                  <div style={{ color: "var(--muted)", fontSize: ".88rem", marginBottom: 10 }}>
                    Submitted by <strong>{doerName}</strong> ({doerPhone}) · #{sub.id}
                    · {new Date(sub.createdAt).toLocaleDateString("en-NG", { day: "numeric", month: "short", year: "numeric" })}
                  </div>
                  <div style={{
                    background: "var(--bg)", borderRadius: 10, padding: "10px 14px",
                    fontSize: ".9rem", whiteSpace: "pre-wrap", wordBreak: "break-word",
                  }}>
                    {sub.proof}
                  </div>
                </div>
                <AdminSubActions subId={sub.id} status={sub.status} disputed={sub.disputed} />
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}

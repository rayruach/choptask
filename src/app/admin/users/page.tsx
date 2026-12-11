import { requireAdmin } from "@/lib/adminAuth";
import { db } from "@/lib/db";
import { users } from "@/lib/schema";
import { desc, eq } from "drizzle-orm";

export default async function AdminUsersPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  await requireAdmin();
  const { tab = "user" } = await searchParams;
  const type = tab === "business" ? "business" : "user";

  const rows = await db
    .select({
      id: users.id, name: users.name, phone: users.phone,
      email: users.email, createdAt: users.createdAt,
    })
    .from(users)
    .where(eq(users.type, type))
    .orderBy(desc(users.createdAt));

  const tabs = [
    { key: "user", label: "Task doers" },
    { key: "business", label: "Businesses" },
  ];

  return (
    <>
      <h2 style={{ marginBottom: 20 }}>Users</h2>
      <div style={{ display: "flex", gap: 8, marginBottom: 24 }}>
        {tabs.map((t) => (
          <a key={t.key} href={`/admin/users?tab=${t.key}`} style={{
            padding: "6px 18px", borderRadius: 99, fontWeight: 600, fontSize: ".9rem",
            background: tab === t.key ? "#0A3B2C" : "var(--surface)",
            color: tab === t.key ? "#F4F7EE" : "var(--text)",
            textDecoration: "none", boxShadow: "0 2px 0 var(--line)",
          }}>
            {t.label} ({rows.length})
          </a>
        ))}
      </div>

      <div style={{ background: "var(--surface)", borderRadius: 18, overflow: "hidden", boxShadow: "0 2px 0 var(--line)" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: ".9rem" }}>
          <thead>
            <tr style={{ background: "var(--bg)", textAlign: "left" }}>
              <th style={th}>#</th>
              <th style={th}>Name</th>
              <th style={th}>{type === "user" ? "Phone" : "Email"}</th>
              <th style={th}>Joined</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr><td colSpan={4} style={{ padding: "20px 16px", color: "var(--muted)" }}>No {type === "user" ? "task doers" : "businesses"} yet.</td></tr>
            ) : rows.map((u) => (
              <tr key={u.id} style={{ borderTop: "1px solid var(--line)" }}>
                <td style={td}>{u.id}</td>
                <td style={td}>{u.name}</td>
                <td style={td}>{type === "user" ? u.phone : u.email}</td>
                <td style={td}>{new Date(u.createdAt).toLocaleDateString("en-NG", { day: "numeric", month: "short", year: "numeric" })}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

const th: React.CSSProperties = { padding: "10px 16px", fontWeight: 700, fontSize: ".85rem", color: "var(--muted)" };
const td: React.CSSProperties = { padding: "12px 16px" };

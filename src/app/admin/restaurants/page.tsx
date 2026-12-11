import { requireAdmin } from "@/lib/adminAuth";
import { db } from "@/lib/db";
import { restaurants } from "@/lib/schema";
import { desc, eq } from "drizzle-orm";
import AdminRestActions from "./AdminRestActions";

export default async function AdminRestaurantsPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  await requireAdmin();
  const { tab = "pending" } = await searchParams;
  const status = tab === "verified" ? "verified" : "pending";

  const rows = await db
    .select()
    .from(restaurants)
    .where(eq(restaurants.status, status))
    .orderBy(desc(restaurants.id));

  const tabs = ["pending", "verified"];

  return (
    <>
      <h2 style={{ marginBottom: 20 }}>Restaurants</h2>
      <div style={{ display: "flex", gap: 8, marginBottom: 24 }}>
        {tabs.map((t) => (
          <a key={t} href={`/admin/restaurants?tab=${t}`} style={{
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
        <p style={{ color: "var(--muted)" }}>No {status} restaurants.</p>
      ) : (
        <div style={{ display: "grid", gap: 14, gridTemplateColumns: "repeat(auto-fill,minmax(min(100%,420px),1fr))" }}>
          {rows.map((r) => (
            <div key={r.id} style={{
              background: "var(--surface)", borderRadius: 18, padding: 20,
              boxShadow: "0 2px 0 var(--line)",
            }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12 }}>
                <div>
                  <div style={{ fontSize: "1.5rem", marginBottom: 6 }}>{r.emoji}</div>
                  <strong style={{ fontSize: "1.05rem" }}>{r.name}</strong>
                  <div style={{ color: "var(--muted)", fontSize: ".88rem", marginTop: 4 }}>
                    {r.cuisine} · {r.area}, {r.city}
                  </div>
                  <div style={{ color: "var(--muted)", fontSize: ".88rem" }}>{r.address}</div>
                  <div style={{ color: "var(--muted)", fontSize: ".88rem" }}>Open {r.hours}</div>
                  <div style={{ fontSize: ".88rem", marginTop: 6 }}>
                    <strong>Meal:</strong> {r.meal}
                  </div>
                  <div style={{ fontSize: ".88rem", color: "var(--muted)" }}>
                    Services: {r.services.split(",").join(", ")}
                  </div>
                </div>
                <AdminRestActions restId={r.id} status={r.status} />
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}

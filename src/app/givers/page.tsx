import { db } from "@/lib/db";
import { tasks } from "@/lib/schema";
import { eq, sql } from "drizzle-orm";

export const dynamic = "force-dynamic";

const BADGES = [
  { min: 100, label: "🍗 Hundred Club", emoji: "🏆" },
  { min: 50, label: "🍛 Fifty Feeder", emoji: "🥇" },
  { min: 10, label: "🍲 Meal Giver", emoji: "🥈" },
  { min: 1, label: "✨ First Meal", emoji: "🥉" },
];

export default async function GiversPage() {
  // Aggregate meals funded per poster (paid or live tasks only)
  const rows = await db
    .select({
      sponsor: tasks.sponsor,
      mealsFunded: sql<number>`sum(${tasks.mealsTotal})`.mapWith(Number),
      tasksPosted: sql<number>`count(*)`.mapWith(Number),
      giveaways: sql<number>`sum(case when ${tasks.kind} = 'giveaway' then 1 else 0 end)`.mapWith(Number),
    })
    .from(tasks)
    .where(sql`${tasks.status} in ('live', 'ended') and ${tasks.paidAt} is not null`)
    .groupBy(tasks.sponsor)
    .orderBy(sql`sum(${tasks.mealsTotal}) desc`);

  const givers = rows.map((g) => {
    const badge = BADGES.find((b) => g.mealsFunded >= b.min)!;
    return { ...g, badge };
  });

  return (
    <main className="wrap" style={{ paddingTop: 40, paddingBottom: 80 }}>
      <h2>The Givers</h2>
      <p className="sub">
        These are the people and businesses funding meals on ChopTask. Every meal below went to someone who needed it.
      </p>

      {givers.length === 0 ? (
        <p className="empty">No givers yet. Be the first - post a task or fund free meals today.</p>
      ) : (
        <div className="rgrid">
          {givers.map((g, i) => (
            <article className="rc" key={g.sponsor} style={{ display: "flex", gap: 16, alignItems: "center", padding: 20 }}>
              <div style={{
                width: 56, height: 56, borderRadius: "50%",
                background: i === 0 ? "#FFE08A" : i === 1 ? "#BFE5CD" : i === 2 ? "#D3DDF3" : "var(--bg)",
                display: "grid", placeItems: "center", flexShrink: 0,
                font: `800 ${i < 3 ? "1.4rem" : "1.1rem"} var(--display)`,
              }}>
                {i < 3 ? i + 1 : g.sponsor.charAt(0)}
              </div>
              <div>
                <h3 style={{ fontSize: "1.15rem", marginBottom: 4 }}>{g.sponsor}</h3>
                <div className="by" style={{ marginBottom: 6 }}>
                  {g.mealsFunded} meal{g.mealsFunded === 1 ? "" : "s"} funded
                  {g.giveaways > 0 && ` · ${g.giveaways} free meal gift${g.giveaways === 1 ? "" : "s"}`}
                </div>
                <span style={{
                  display: "inline-block", background: "var(--bg)", borderRadius: 99,
                  padding: "2px 10px", fontSize: ".8rem", fontWeight: 700,
                }}>
                  {g.badge.emoji} {g.badge.label}
                </span>
              </div>
            </article>
          ))}
        </div>
      )}

      <p style={{ marginTop: 32, textAlign: "center" }}>
        <a className="btn" href="/post">Join them - post a task or fund free meals</a>
      </p>
    </main>
  );
}

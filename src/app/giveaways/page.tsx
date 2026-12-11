import { db } from "@/lib/db";
import { tasks } from "@/lib/schema";
import { sql } from "drizzle-orm";

export const dynamic = "force-dynamic";

const BADGES = [
  { min: 100, label: "Hundred Club", emoji: "🏆" },
  { min: 50, label: "Fifty Feeder", emoji: "🥇" },
  { min: 10, label: "Meal Giver", emoji: "🥈" },
  { min: 1, label: "First Meal", emoji: "✨" },
];

export default async function GiveawaysPage() {
  const rows = await db
    .select({
      sponsor: tasks.sponsor,
      mealsFunded: sql<number>`sum(${tasks.mealsTotal})`.mapWith(Number),
      giveaways: sql<number>`sum(case when ${tasks.kind} = 'giveaway' then 1 else 0 end)`.mapWith(Number),
      taskCount: sql<number>`sum(case when ${tasks.kind} != 'giveaway' then 1 else 0 end)`.mapWith(Number),
    })
    .from(tasks)
    .where(sql`${tasks.status} in ('live', 'ended') and ${tasks.paidAt} is not null`)
    .groupBy(tasks.sponsor)
    .orderBy(sql`sum(${tasks.mealsTotal}) desc`);

  const givers = rows.map((g) => ({
    ...g,
    badge: BADGES.find((b) => g.mealsFunded >= b.min)!,
  }));

  const totalMeals = givers.reduce((a, g) => a + g.mealsFunded, 0);

  return (
    <main>
      {/* Hero - distinct from homepage: dark green with SVG food pattern and centred text */}
      <header style={{
        background: "var(--forest)",
        color: "var(--onforest)",
        position: "relative",
        overflow: "hidden",
        padding: "72px 20px 80px",
        textAlign: "center",
      }}>
        {/* SVG scattered food pattern background */}
        <svg
          aria-hidden="true"
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: 0.07, pointerEvents: "none" }}
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <pattern id="food" x="0" y="0" width="80" height="80" patternUnits="userSpaceOnUse">
              <text x="8" y="28" fontSize="22">🍛</text>
              <text x="48" y="60" fontSize="18">🎁</text>
              <text x="4" y="68" fontSize="16">🍲</text>
              <text x="52" y="22" fontSize="20">🥘</text>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#food)" />
        </svg>

        {/* Large centred icon */}
        <div style={{
          width: 96, height: 96, borderRadius: "50%",
          background: "var(--yellow)",
          display: "grid", placeItems: "center",
          fontSize: "2.6rem", margin: "0 auto 28px",
          boxShadow: "0 16px 40px -12px rgba(0,0,0,.5)",
          position: "relative",
        }}>
          🎁
        </div>

        <h1 style={{
          font: `800 clamp(2.2rem,8vw,3.8rem)/1.05 var(--display)`,
          letterSpacing: "-.02em",
          margin: "0 0 16px",
          position: "relative",
        }}>
          Free Meals
        </h1>
        <p style={{
          fontSize: "1.1rem",
          color: "rgba(244,247,238,.8)",
          maxWidth: "44ch",
          margin: "0 auto 32px",
          position: "relative",
        }}>
          Every name below chose to feed someone for free. See who is giving the most and join them.
        </p>

        {/* Live stats */}
        {totalMeals > 0 && (
          <div style={{
            display: "inline-flex", gap: 24, flexWrap: "wrap", justifyContent: "center",
            background: "rgba(244,247,238,.1)", borderRadius: 20, padding: "16px 32px",
            position: "relative",
          }}>
            <div>
              <div style={{ font: `800 2rem var(--display)`, color: "var(--yellow)" }}>{totalMeals}</div>
              <div style={{ fontSize: ".85rem", color: "rgba(244,247,238,.65)" }}>meals funded</div>
            </div>
            <div>
              <div style={{ font: `800 2rem var(--display)`, color: "var(--yellow)" }}>{givers.length}</div>
              <div style={{ fontSize: ".85rem", color: "rgba(244,247,238,.65)" }}>givers</div>
            </div>
          </div>
        )}
      </header>

      {/* Dashed edge */}
      <div className="edge" aria-hidden="true"></div>

      <section>
        <div className="wrap">
          {givers.length === 0 ? (
            <div style={{ padding: "80px 0", textAlign: "center" }}>
              <div style={{ fontSize: "4rem", marginBottom: 16 }}>🌱</div>
              <p style={{ fontSize: "1.3rem", fontWeight: 700, marginBottom: 8 }}>No givers yet.</p>
              <p className="sub">Be the first - post a task or fund free meals today.</p>
              <a className="btn" href="/post" style={{ marginTop: 20, display: "inline-flex" }}>Post now</a>
            </div>
          ) : (
            <>
              <div className="rgrid" style={{ marginTop: 8 }}>
                {givers.map((g, i) => (
                  <article className="rc" key={g.sponsor} style={{ display: "flex", gap: 16, alignItems: "center", padding: 20 }}>
                    {/* Rank badge */}
                    <div style={{
                      width: 52, height: 52, borderRadius: "50%", flexShrink: 0,
                      background: i === 0 ? "#FFE08A" : i === 1 ? "#BFE5CD" : i === 2 ? "#D3DDF3" : "var(--bg)",
                      display: "grid", placeItems: "center",
                      font: `800 ${i < 3 ? "1.4rem" : "1rem"} var(--display)`,
                      color: "#14231C",
                    }}>
                      {i < 3 ? ["🥇", "🥈", "🥉"][i] : `#${i + 1}`}
                    </div>
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div style={{ fontWeight: 800, fontSize: "1.05rem", marginBottom: 2 }}>{g.sponsor}</div>
                      <div className="by" style={{ marginBottom: 8 }}>
                        {g.mealsFunded} meal{g.mealsFunded === 1 ? "" : "s"} funded
                      {g.giveaways > 0 && ` · ${g.giveaways} free meal gift${g.giveaways === 1 ? "" : "s"}`}
                        {g.taskCount > 0 && ` · ${g.taskCount} task${g.taskCount === 1 ? "" : "s"}`}
                      </div>
                      {g.badge && (
                        <span style={{
                          display: "inline-block", background: "var(--bg)", borderRadius: 99,
                          padding: "2px 10px", fontSize: ".8rem", fontWeight: 700, marginBottom: 10,
                        }}>
                          {g.badge.emoji} {g.badge.label}
                        </span>
                      )}
                      <div>
                        <a href={`/sponsors/${encodeURIComponent(g.sponsor)}`} className="btn sm out">
                          View sponsor
                        </a>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
              <p style={{ marginTop: 40, textAlign: "center" }}>
                <a className="btn" href="/post">Join them - post a task or fund free meals</a>
              </p>
            </>
          )}
        </div>
      </section>
    </main>
  );
}

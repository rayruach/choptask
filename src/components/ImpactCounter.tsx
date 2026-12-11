import { db } from "@/lib/db";
import { tasks, submissions, restaurants, rewards } from "@/lib/schema";
import { sql, eq } from "drizzle-orm";

export default async function ImpactCounter() {
  const [
    [mealsFunded],
    [tasksLive],
    [proofsSent],
    [mealsRedeemed],
    [restCount],
  ] = await Promise.all([
    db.select({ n: sql<number>`coalesce(sum(${tasks.mealsTotal}),0)`.mapWith(Number) })
      .from(tasks)
      .where(sql`${tasks.paidAt} is not null`),
    db.select({ n: sql<number>`count(*)`.mapWith(Number) })
      .from(tasks)
      .where(eq(tasks.status, "live")),
    db.select({ n: sql<number>`count(*)`.mapWith(Number) })
      .from(submissions),
    db.select({ n: sql<number>`count(*)`.mapWith(Number) })
      .from(rewards)
      .where(sql`${rewards.status} in ('ticket','cash','redeemed')`),
    db.select({ n: sql<number>`count(*)`.mapWith(Number) })
      .from(restaurants)
      .where(eq(restaurants.status, "verified")),
  ]);

  const stats = [
    { value: mealsFunded.n, label: "meals funded" },
    { value: tasksLive.n, label: "tasks live now" },
    { value: proofsSent.n, label: "proofs submitted" },
    { value: mealsRedeemed.n, label: "rewards claimed" },
    { value: restCount.n, label: "partner restaurants" },
  ];

  // Only show if there's real data — don't show zeroes
  const hasData = stats.some((s) => s.value > 0);
  if (!hasData) return null;

  return (
    <section style={{
      background: "var(--forest)",
      color: "var(--onforest)",
      padding: "48px 20px",
    }}>
      <div className="wrap">
        <p style={{
          textAlign: "center",
          fontWeight: 700,
          fontSize: ".9rem",
          letterSpacing: ".08em",
          textTransform: "uppercase",
          color: "rgba(244,247,238,.55)",
          marginBottom: 28,
        }}>
          ChopTask in numbers
        </p>
        <div style={{
          display: "grid",
          gap: 24,
          gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
          textAlign: "center",
        }}>
          {stats.filter((s) => s.value > 0).map((s) => (
            <div key={s.label}>
              <div style={{
                font: "800 2.4rem/1 var(--display)",
                color: "var(--yellow)",
                letterSpacing: "-.02em",
                marginBottom: 6,
              }}>
                {s.value.toLocaleString("en-NG")}
              </div>
              <div style={{
                fontSize: ".88rem",
                color: "rgba(244,247,238,.65)",
                fontWeight: 600,
              }}>
                {s.label}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

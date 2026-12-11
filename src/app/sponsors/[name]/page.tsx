import { db } from "@/lib/db";
import { tasks, users } from "@/lib/schema";
import { desc, eq, sql } from "drizzle-orm";
import Link from "next/link";
import { notFound } from "next/navigation";
import TaskGrid from "@/components/TaskGrid";

export const dynamic = "force-dynamic";

export default async function SponsorProfilePage({
  params,
}: {
  params: Promise<{ name: string }>;
}) {
  const { name } = await params;
  const sponsorName = decodeURIComponent(name);

  // Get all tasks by this sponsor
  const allTasks = await db
    .select()
    .from(tasks)
    .where(eq(tasks.sponsor, sponsorName))
    .orderBy(desc(tasks.createdAt));

  if (allTasks.length === 0) notFound();

  // Get sponsor account info if it exists
  const bizRows = await db
    .select({ name: users.name, email: users.email, createdAt: users.createdAt })
    .from(users)
    .where(eq(users.name, sponsorName))
    .limit(1);
  const biz = bizRows[0];

  const liveTasks = allTasks.filter((t) => t.status === "live");
  const endedTasks = allTasks.filter((t) => t.status === "ended");
  const mealsFunded = allTasks
    .filter((t) => t.paidAt)
    .reduce((a, t) => a + t.mealsTotal, 0);
  const mealsLeft = liveTasks.reduce((a, t) => a + t.mealsLeft, 0);
  const freeMeals = allTasks.filter((t) => t.isFree === "yes").length;

  const liveData = liveTasks.map((t) => ({
    id: t.id, kind: t.kind, type: t.type, emoji: t.emoji, title: t.title,
    sponsor: t.sponsor, left: t.mealsLeft, mins: t.minutes, location: t.location,
  }));

  return (
    <main>
      {/* Hero */}
      <header className="hero" style={{ padding: "40px 0 56px" }}>
        <div className="wrap">
          <div>
            <p style={{ color: "rgba(244,247,238,.6)", fontWeight: 600, marginBottom: 8, fontSize: ".95rem" }}>
              Sponsor profile
            </p>
            <h1 style={{ fontSize: "clamp(2rem,8vw,3.6rem)" }}>
              {sponsorName}
            </h1>
            {biz?.email && (
              <p style={{ color: "rgba(244,247,238,.7)", margin: "10px 0 0", fontSize: ".95rem" }}>
                {biz.email}
              </p>
            )}
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 24 }}>
              <div style={{ background: "rgba(244,247,238,.12)", borderRadius: 14, padding: "12px 20px", textAlign: "center" }}>
                <div style={{ font: "800 1.8rem var(--display)", color: "var(--yellow)" }}>{mealsFunded}</div>
                <div style={{ fontSize: ".85rem", color: "rgba(244,247,238,.7)" }}>meals funded</div>
              </div>
              <div style={{ background: "rgba(244,247,238,.12)", borderRadius: 14, padding: "12px 20px", textAlign: "center" }}>
                <div style={{ font: "800 1.8rem var(--display)", color: "var(--yellow)" }}>{allTasks.length}</div>
                <div style={{ fontSize: ".85rem", color: "rgba(244,247,238,.7)" }}>tasks posted</div>
              </div>
              {freeMeals > 0 && (
                <div style={{ background: "rgba(244,247,238,.12)", borderRadius: 14, padding: "12px 20px", textAlign: "center" }}>
                  <div style={{ font: "800 1.8rem var(--display)", color: "var(--yellow)" }}>{freeMeals}</div>
                  <div style={{ fontSize: ".85rem", color: "rgba(244,247,238,.7)" }}>free meal gifts</div>
                </div>
              )}
              {mealsLeft > 0 && (
                <div style={{ background: "rgba(244,247,238,.12)", borderRadius: 14, padding: "12px 20px", textAlign: "center" }}>
                  <div style={{ font: "800 1.8rem var(--display)", color: "var(--yellow)" }}>{mealsLeft}</div>
                  <div style={{ fontSize: ".85rem", color: "rgba(244,247,238,.7)" }}>rewards still available</div>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>
      <div className="edge" aria-hidden="true"></div>

      {/* Live tasks */}
      {liveTasks.length > 0 && (
        <section>
          <div className="wrap">
            <h2>Open tasks from {sponsorName}</h2>
            <p className="sub">Complete one of these to earn a reward from this sponsor.</p>
            <TaskGrid tasks={liveData} hideFilter />
          </div>
        </section>
      )}

      {/* Past tasks */}
      {endedTasks.length > 0 && (
        <section style={{ paddingTop: liveTasks.length > 0 ? 8 : 56 }}>
          <div className="wrap">
            <h2 style={{ fontSize: "1.5rem" }}>Past tasks</h2>
            <div style={{ display: "grid", gap: 12, marginTop: 16 }}>
              {endedTasks.map((t) => (
                <div key={t.id} style={{
                  background: "var(--surface)", borderRadius: 14, padding: "14px 16px",
                  display: "flex", justifyContent: "space-between", alignItems: "center",
                  gap: 12, flexWrap: "wrap",
                  boxShadow: "0 2px 0 var(--line)",
                }}>
                  <div>
                    <span style={{ marginRight: 8 }}>{t.emoji}</span>
                    <strong>{t.title}</strong>
                    <span className="by" style={{ display: "block", marginTop: 2 }}>
                      {t.mealsTotal - t.mealsLeft} of {t.mealsTotal} rewards claimed · {t.type}
                    </span>
                  </div>
                  <span style={{
                    background: "var(--bg)", borderRadius: 99, padding: "2px 10px",
                    fontSize: ".8rem", fontWeight: 700, color: "var(--muted)",
                  }}>Ended</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {liveTasks.length === 0 && endedTasks.length === 0 && (
        <section>
          <div className="wrap">
            <p className="empty">No tasks yet from this sponsor.</p>
          </div>
        </section>
      )}

      <section style={{ paddingTop: 8 }}>
        <div className="wrap">
          <Link className="btn out sm" href="/giveaways">← Back to Free Meals</Link>
        </div>
      </section>
    </main>
  );
}

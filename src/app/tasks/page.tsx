import { db } from "@/lib/db";
import { tasks } from "@/lib/schema";
import { desc, eq } from "drizzle-orm";
import AllTasksGrid from "./AllTasksGrid";

export const dynamic = "force-dynamic";

export default async function TasksPage() {
  const rows = await db.select().from(tasks)
    .where(eq(tasks.status, "live"))
    .orderBy(desc(tasks.createdAt));

  const data = rows.map((t) => ({
    id: t.id,
    kind: t.kind,
    type: t.type,
    emoji: t.emoji,
    title: t.title,
    sponsor: t.sponsor,
    left: t.mealsLeft,
    mins: t.minutes,
    location: t.location,
    state: t.state,
    isFree: t.isFree === "yes",
    rewardPerPerson: t.rewardPerPerson,
    eventName: t.eventName,
  }));

  return (
    <main>
      <header style={{
        background: "var(--forest)",
        color: "var(--onforest)",
        padding: "48px 20px 56px",
      }}>
        <div className="wrap">
          <h1 style={{
            font: "800 clamp(2rem,7vw,3.2rem)/1.05 var(--display)",
            letterSpacing: "-.02em",
            margin: "0 0 12px",
          }}>
            All Tasks
          </h1>
          <p style={{
            color: "rgba(244,247,238,.8)",
            fontSize: "1.05rem",
            margin: 0,
            maxWidth: "44ch",
          }}>
            {data.length} task{data.length === 1 ? "" : "s"} open right now.
            Complete one and earn a free meal or cash.
          </p>
        </div>
      </header>
      <div className="edge" aria-hidden="true" />
      <section>
        <div className="wrap">
          <AllTasksGrid tasks={data} />
        </div>
      </section>
    </main>
  );
}

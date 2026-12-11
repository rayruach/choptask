import { redirect, notFound } from "next/navigation";
import { and, eq, inArray } from "drizzle-orm";
import { db } from "@/lib/db";
import { tasks, submissions, users } from "@/lib/schema";
import { getSessionUser } from "@/lib/auth";
import TaskCard from "./TaskCard";

export const dynamic = "force-dynamic";

export default async function TaskPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const taskRows = await db.select().from(tasks).where(eq(tasks.id, Number(id))).limit(1);
  const task = taskRows[0];
  if (!task || task.status !== "live") notFound();

  const user = await getSessionUser();
  if (!user) redirect(`/login?next=/task/${id}`);

  const isOwnTask = task.businessId === user.id;

  // Poster contact
  const posterRows = await db
    .select({ phone: users.phone, email: users.email, name: users.name })
    .from(users)
    .where(eq(users.id, task.businessId))
    .limit(1);
  const poster = posterRows[0];

  // Existing submission
  const existingRows = await db.select().from(submissions)
    .where(and(
      eq(submissions.taskId, task.id),
      eq(submissions.userId, user.id),
      inArray(submissions.status, ["pending", "approved", "rejected"]),
    )).limit(1);
  const existing = existingRows[0];

  return (
    <main className="wrap page" style={{ maxWidth: 560 }}>
      <TaskCard
        task={{
          id: task.id,
          kind: task.kind,
          type: task.type,
          emoji: task.emoji,
          title: task.title,
          sponsor: task.sponsor,
          reference: task.reference || `CHOP-T${String(task.id).padStart(5, "0")}`,
          mealsLeft: task.mealsLeft,
          minutes: task.minutes,
          location: task.location,
          steps: task.steps,
          isFree: task.isFree === "yes",
          rewardPerPerson: task.rewardPerPerson,
        }}
        poster={poster ? {
          name: poster.name,
          phone: poster.phone,
          email: poster.email,
        } : null}
        isOwnTask={isOwnTask}
        existingStatus={existing?.status || null}
        existingSubId={existing?.id || null}
      />
    </main>
  );
}

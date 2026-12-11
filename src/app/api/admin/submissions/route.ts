import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { submissions, tasks, rewards, users } from "@/lib/schema";
import { isAdmin } from "@/lib/adminAuth";
import { sendProofApproved, sendProofRejected } from "@/lib/email";

export async function POST(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { subId, decision } = await req.json();
  if (!subId || (decision !== "approved" && decision !== "rejected")) {
    return NextResponse.json({ error: "Missing or invalid fields" }, { status: 400 });
  }

  const rows = await db.select({ sub: submissions, task: tasks })
    .from(submissions)
    .innerJoin(tasks, eq(submissions.taskId, tasks.id))
    .where(eq(submissions.id, Number(subId)))
    .limit(1);

  const row = rows[0];
  if (!row) return NextResponse.json({ error: "Not found." }, { status: 404 });

  // Admin decides pending submissions and resolves disputed rejections
  if (row.sub.status !== "pending" && row.sub.disputed !== "yes") {
    return NextResponse.json({ error: "Already decided." }, { status: 409 });
  }

  const doerRows = await db.select({ email: users.email }).from(users).where(eq(users.id, row.sub.userId)).limit(1);

  if (decision === "approved") {
    if (row.task.mealsLeft < 1) return NextResponse.json({ error: "No rewards left on this task." }, { status: 409 });
    await db.transaction(async (tx) => {
      await tx.update(submissions).set({ status: "approved", disputed: "resolved" }).where(eq(submissions.id, row.sub.id));
      await tx.update(tasks).set({ mealsLeft: row.task.mealsLeft - 1 }).where(eq(tasks.id, row.task.id));
      await tx.insert(rewards).values({
        userId: row.sub.userId,
        submissionId: row.sub.id,
        taskTitle: row.task.title,
        sponsor: row.task.sponsor,
        status: "ready",
      });
    });
    if (doerRows[0]?.email) {
      await sendProofApproved(doerRows[0].email, row.task.title, row.task.rewardPerPerson).catch(() => {});
    }
  } else {
    await db.update(submissions)
      .set({ status: "rejected", disputed: "resolved" })
      .where(eq(submissions.id, row.sub.id));
    if (doerRows[0]?.email) {
      await sendProofRejected(doerRows[0].email, row.task.title).catch(() => {});
    }
  }

  return NextResponse.json({ ok: true, decision });
}

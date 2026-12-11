import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { tasks, submissions, rewards, users } from "@/lib/schema";
import { getSessionUser } from "@/lib/auth";
import { sendProofApproved, sendProofRejected } from "@/lib/email";

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser();
  if (!user || user.type !== "business") {
    return NextResponse.json({ error: "Business accounts only." }, { status: 401 });
  }
  const { id } = await params;
  const { decision } = await req.json();
  if (decision !== "approved" && decision !== "rejected") {
    return NextResponse.json({ error: "Approve or reject only." }, { status: 400 });
  }

  const rows = await db.select({ sub: submissions, task: tasks })
    .from(submissions)
    .innerJoin(tasks, eq(submissions.taskId, tasks.id))
    .where(eq(submissions.id, Number(id))).limit(1);

  const row = rows[0];
  if (!row || row.task.businessId !== user.id) {
    return NextResponse.json({ error: "Not found." }, { status: 404 });
  }
  if (row.sub.status !== "pending") {
    return NextResponse.json({ error: "You already decided on this proof." }, { status: 409 });
  }

  // Task doer info for email
  const doerRows = await db.select({ email: users.email, phone: users.phone })
    .from(users).where(eq(users.id, row.sub.userId)).limit(1);
  const doer = doerRows[0];

  if (decision === "approved") {
    if (row.task.mealsLeft < 1) return NextResponse.json({ error: "All rewards for this task are used." }, { status: 409 });
    await db.transaction(async (tx) => {
      await tx.update(submissions).set({ status: "approved" }).where(eq(submissions.id, row.sub.id));
      await tx.update(tasks).set({ mealsLeft: row.task.mealsLeft - 1 }).where(eq(tasks.id, row.task.id));
      await tx.insert(rewards).values({
        userId: row.sub.userId,
        submissionId: row.sub.id,
        taskTitle: row.task.title,
        sponsor: row.task.sponsor,
        status: "ready",
      });
    });
    if (doer?.email) {
      await sendProofApproved(doer.email, row.task.title, row.task.rewardPerPerson).catch(() => {});
    }
  } else {
    await db.update(submissions).set({ status: "rejected" }).where(eq(submissions.id, row.sub.id));
    if (doer?.email) {
      await sendProofRejected(doer.email, row.task.title).catch(() => {});
    }
  }

  return NextResponse.json({ ok: true, decision });
}

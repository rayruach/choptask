import { NextResponse } from "next/server";
import { and, eq, inArray } from "drizzle-orm";
import { db } from "@/lib/db";
import { tasks, submissions, users } from "@/lib/schema";
import { getSessionUser } from "@/lib/auth";
import { sendProofReceived, sendNewProofAlert } from "@/lib/email";

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "not_logged_in" }, { status: 401 });

  const { id } = await params;
  const { proof } = await req.json();
  if (!proof || String(proof).trim().length < 3) {
    return NextResponse.json({ error: "Add your proof so we can check the task." }, { status: 400 });
  }

  const taskRows = await db.select().from(tasks).where(eq(tasks.id, Number(id))).limit(1);
  const task = taskRows[0];
  if (!task || task.status !== "live" || task.mealsLeft < 1) {
    return NextResponse.json({ error: "This task is closed." }, { status: 404 });
  }

  if (task.businessId === user.id) {
    return NextResponse.json({ error: "You cannot submit proof on your own task." }, { status: 403 });
  }

  const dup = await db.select({ id: submissions.id }).from(submissions)
    .where(and(
      eq(submissions.taskId, task.id),
      eq(submissions.userId, user.id),
      inArray(submissions.status, ["pending", "approved"]),
    )).limit(1);
  if (dup.length) {
    return NextResponse.json({ error: "You already sent proof for this task. It is being checked." }, { status: 409 });
  }

  const sub = await db.insert(submissions).values({
    taskId: task.id, userId: user.id, proof: String(proof).trim(),
  }).returning({ id: submissions.id, status: submissions.status });

  // Notify doer and sponsor (fire and forget)
  if (user.email) sendProofReceived(user.email, task.title).catch(() => {});
  const bizRows = await db.select({ email: users.email }).from(users).where(eq(users.id, task.businessId)).limit(1);
  if (bizRows[0]?.email) {
    sendNewProofAlert(bizRows[0].email, task.title, user.name).catch(() => {});
  }

  return NextResponse.json({ ok: true, submissionId: sub[0].id, status: sub[0].status });
}

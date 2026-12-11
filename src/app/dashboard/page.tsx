import { redirect } from "next/navigation";
import { and, desc, eq, inArray, lt } from "drizzle-orm";
import { db } from "@/lib/db";
import { tasks, submissions, rewards, restaurants, users } from "@/lib/schema";
import { getSessionUser } from "@/lib/auth";
import UserDash from "./UserDash";
import BizDash from "./BizDash";
import { platformFee, cashPayout } from "@/lib/constants";

export default async function DashboardPage({ searchParams }: { searchParams: Promise<{ payment?: string }> }) {
  const { payment } = await searchParams;
  const user = await getSessionUser();
  if (!user) redirect("/login?next=/dashboard");

  const banner = payment === "success"
    ? { text: "Payment confirmed 🎉 We are reviewing your task and will make it live shortly.", bg: "#BFE5CD" }
    : payment === "failed"
    ? { text: "Payment did not go through. You can try posting the task again.", bg: "#FFC2BC" }
    : null;

  if (user.type === "business") {
    const taskRows = await db.select().from(tasks)
      .where(eq(tasks.businessId, user.id)).orderBy(desc(tasks.createdAt));
    const taskIds = taskRows.map((t) => t.id);
    const subs = taskIds.length
      ? await db.select({
          id: submissions.id, taskId: submissions.taskId,
          proof: submissions.proof, status: submissions.status,
          disputed: submissions.disputed,
          createdAt: submissions.createdAt,
          name: users.name,
          phone: users.phone,
        }).from(submissions)
          .innerJoin(users, eq(submissions.userId, users.id))
          .where(inArray(submissions.taskId, taskIds))
          .orderBy(desc(submissions.createdAt))
      : [];
    return (
      <>
        {banner && (
          <div style={{ background: banner.bg, borderRadius: 14, padding: "14px 18px", fontWeight: 600, marginTop: 16 }}>
            {banner.text}
          </div>
        )}
        <BizDash
        name={user.name}
        email={user.email!}
        tasks={taskRows.map((t) => ({
          id: t.id, title: t.title, type: t.type,
          meals: t.mealsTotal, left: t.mealsLeft, status: t.status,
          rewardPerPerson: t.rewardPerPerson,
          fee: platformFee(t.rewardPerPerson),
          subs: subs.filter((s) => s.taskId === t.id).map((s) => ({
            id: s.id, name: s.name, phone: s.phone,
            proof: s.proof, status: s.status, disputed: s.disputed,
            createdAt: s.createdAt.toISOString(),
          })),
        }))}
        />
      </>
    );
  }

  // Auto-escalate: any pending proof older than 3 days becomes disputed so admin can rule
  await db.update(submissions)
    .set({ disputed: "yes" })
    .where(and(
      eq(submissions.status, "pending"),
      eq(submissions.disputed, "no"),
      lt(submissions.createdAt, new Date(Date.now() - 3 * 24 * 60 * 60 * 1000)),
    ));

  // Expire anyRestaurant rewards where photo was not uploaded within 24 hours
  await db.update(rewards)
    .set({ status: "expired" })
    .where(and(
      eq(rewards.status, "anyRestaurant"),
      lt(rewards.mealPhotoDeadline, new Date()),
    ));

  const restRows = await db.select({
    name: restaurants.name,
    slug: restaurants.slug,
    bankAccountName: restaurants.bankAccountName,
    bankAccountNumber: restaurants.bankAccountNumber,
    bankCode: restaurants.bankCode,
    bankName: restaurants.bankName,
    paystackRecipientCode: restaurants.paystackRecipientCode,
  }).from(restaurants).where(eq(restaurants.status, "verified"));
  const meRows = await db.select().from(users).where(eq(users.id, user.id)).limit(1);
  const me = meRows[0];

  const rewardRows = await db.select().from(rewards)
    .where(eq(rewards.userId, user.id)).orderBy(desc(rewards.createdAt));

  // join rewards → submissions → tasks to get rewardPerPerson
  const rewardIds = rewardRows.map((r) => r.submissionId);
  const rewardValues = rewardIds.length
    ? await db.select({ submissionId: submissions.id, rewardPerPerson: tasks.rewardPerPerson })
        .from(submissions)
        .innerJoin(tasks, eq(submissions.taskId, tasks.id))
        .where(inArray(submissions.id, rewardIds))
    : [];
  const valueMap = Object.fromEntries(rewardValues.map((r) => [r.submissionId, r.rewardPerPerson]));

  const pendingRows = await db.select({
    subId: submissions.id,
    title: tasks.title,
    status: submissions.status,
    disputed: submissions.disputed,
  }).from(submissions)
    .innerJoin(tasks, eq(submissions.taskId, tasks.id))
    .where(eq(submissions.userId, user.id))
    .orderBy(desc(submissions.createdAt))
    .limit(20);

  return (
    <>
      {banner && (
        <div style={{ background: banner.bg, borderRadius: 14, padding: "14px 18px", fontWeight: 600, maxWidth: 1100, margin: "16px auto 0" }}>
          {banner.text}
        </div>
      )}
      <UserDash
      name={user.name}
      phone={user.phone!}
      bank={me?.bankName ? { bank: me.bankName, number: me.bankNumber!, name: me.bankAccount! } : null}
      restaurants={restRows.map((r) => r.name)}
      restaurantOptions={restRows}
      pending={pendingRows.filter((p) => p.status === "pending").map((p) => p.title)}
      rejected={pendingRows
        .filter((p) => p.status === "rejected")
        .map((p) => ({ subId: p.subId, title: p.title, disputed: p.disputed }))}
      rewards={rewardRows.map((r) => {
        const rv = valueMap[r.submissionId] ?? 1500;
        return {
          id: r.id, title: r.taskTitle, sponsor: r.sponsor, status: r.status,
          code: r.code, restaurant: r.restaurant, cashTo: r.cashTo,
          rewardValue: rv, cashAmount: cashPayout(rv),
        };
      })}
      />
    </>
  );
}

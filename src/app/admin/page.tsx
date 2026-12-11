import { requireAdmin } from "@/lib/adminAuth";
import { db } from "@/lib/db";
import { users, tasks, submissions, rewards, restaurants } from "@/lib/schema";
import { eq, count, sql } from "drizzle-orm";
import Link from "next/link";

export default async function AdminDashboard() {
  await requireAdmin();

  const [
    [userCount], [bizCount], [taskPending], [taskLive], [taskEnded],
    [subPending], [subApproved], [subRejected],
    [rewardReady], [rewardTicket], [rewardCash], [rewardRedeemed],
    [restPending], [restVerified],
  ] = await Promise.all([
    db.select({ n: count() }).from(users).where(eq(users.type, "user")),
    db.select({ n: count() }).from(users).where(eq(users.type, "business")),
    db.select({ n: count() }).from(tasks).where(eq(tasks.status, "pending")),
    db.select({ n: count() }).from(tasks).where(eq(tasks.status, "live")),
    db.select({ n: count() }).from(tasks).where(eq(tasks.status, "ended")),
    db.select({ n: count() }).from(submissions).where(eq(submissions.status, "pending")),
    db.select({ n: count() }).from(submissions).where(eq(submissions.status, "approved")),
    db.select({ n: count() }).from(submissions).where(eq(submissions.status, "rejected")),
    db.select({ n: count() }).from(rewards).where(eq(rewards.status, "ready")),
    db.select({ n: count() }).from(rewards).where(eq(rewards.status, "ticket")),
    db.select({ n: count() }).from(rewards).where(eq(rewards.status, "cash")),
    db.select({ n: count() }).from(rewards).where(eq(rewards.status, "redeemed")),
    db.select({ n: count() }).from(restaurants).where(eq(restaurants.status, "pending")),
    db.select({ n: count() }).from(restaurants).where(eq(restaurants.status, "verified")),
  ]);

  const stat = (label: string, value: number, href?: string, urgent?: boolean) => (
    <div key={label} style={{
      background: urgent && value > 0 ? "#FFF3CD" : "var(--surface)",
      borderRadius: 16, padding: "16px 20px",
      boxShadow: "0 2px 0 var(--line)",
      border: urgent && value > 0 ? "2px solid #FFC93C" : "2px solid transparent",
    }}>
      <div style={{ fontSize: "2rem", fontWeight: 800, fontFamily: "var(--display)" }}>{value}</div>
      <div style={{ color: "var(--muted)", fontSize: ".88rem", marginTop: 2 }}>{label}</div>
      {href && <Link href={href} style={{ fontSize: ".82rem", color: "#0A3B2C", fontWeight: 700 }}>View →</Link>}
    </div>
  );

  return (
    <>
      <h2 style={{ marginBottom: 6 }}>Dashboard</h2>
      <p style={{ color: "var(--muted)", marginBottom: 28 }}>Live overview of ChopTask activity.</p>

      <h3 style={{ fontSize: "1rem", color: "var(--muted)", marginBottom: 10 }}>ACTION NEEDED</h3>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(180px,1fr))", gap: 14, marginBottom: 32 }}>
        {stat("Tasks awaiting review", taskPending.n, "/admin/tasks?tab=pending", true)}
        {stat("Proofs awaiting review", subPending.n, "/admin/submissions", true)}
        {stat("Restaurant applications", restPending.n, "/admin/restaurants?tab=pending", true)}
      </div>

      <h3 style={{ fontSize: "1rem", color: "var(--muted)", marginBottom: 10 }}>USERS</h3>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(180px,1fr))", gap: 14, marginBottom: 32 }}>
        {stat("Task doers", userCount.n, "/admin/users")}
        {stat("Businesses", bizCount.n, "/admin/users")}
      </div>

      <h3 style={{ fontSize: "1rem", color: "var(--muted)", marginBottom: 10 }}>TASKS</h3>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(180px,1fr))", gap: 14, marginBottom: 32 }}>
        {stat("Live tasks", taskLive.n, "/admin/tasks?tab=live")}
        {stat("Ended tasks", taskEnded.n, "/admin/tasks?tab=ended")}
      </div>

      <h3 style={{ fontSize: "1rem", color: "var(--muted)", marginBottom: 10 }}>SUBMISSIONS & REWARDS</h3>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(180px,1fr))", gap: 14, marginBottom: 32 }}>
        {stat("Approved proofs", subApproved.n)}
        {stat("Rejected proofs", subRejected.n)}
        {stat("Rewards unclaimed", rewardReady.n)}
        {stat("Meal tickets issued", rewardTicket.n)}
        {stat("Cash payouts", rewardCash.n)}
        {stat("Meals redeemed", rewardRedeemed.n)}
      </div>

      <h3 style={{ fontSize: "1rem", color: "var(--muted)", marginBottom: 10 }}>RESTAURANTS</h3>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(180px,1fr))", gap: 14 }}>
        {stat("Verified partners", restVerified.n, "/admin/restaurants?tab=verified")}
      </div>
    </>
  );
}

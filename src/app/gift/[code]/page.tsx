import { db } from "@/lib/db";
import { giftMeals } from "@/lib/schema";
import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

const naira = (n: number) => "\u20A6" + n.toLocaleString("en-NG");

export default async function GiftViewPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const rows = await db.select().from(giftMeals)
    .where(eq(giftMeals.code, code.toUpperCase())).limit(1);
  const gift = rows[0];
  if (!gift) notFound();

  const expired = gift.expiresAt && new Date() > gift.expiresAt;
  const statusLabel = gift.status === "redeemed"
    ? "Used"
    : expired
    ? "Expired"
    : gift.status === "active"
    ? "Active"
    : "Pending";

  const statusColor = gift.status === "active" ? "#BFE5CD"
    : gift.status === "redeemed" ? "#D3DDF3"
    : "#FFC2BC";

  return (
    <main className="wrap page" style={{ maxWidth: 480, textAlign: "center" }}>
      <div style={{ fontSize: "3rem", marginBottom: 16 }}>&#127873;</div>

      {gift.recipientHint && (
        <p style={{ color: "var(--muted)", fontWeight: 600, marginBottom: 4 }}>{gift.recipientHint}</p>
      )}

      <h2 style={{ marginBottom: 6 }}>
        {gift.senderName} is treating you to a meal
      </h2>

      <p style={{ color: "var(--muted)", marginBottom: 24 }}>
        at <strong>{gift.restaurantName}</strong>
      </p>

      {/* Gift card */}
      <div style={{
        background: "linear-gradient(135deg, #FFE08A 0%, #FFC93C 100%)",
        borderRadius: 20, padding: "28px 24px",
        boxShadow: "0 20px 40px -16px rgba(0,0,0,.35)",
        marginBottom: 24, position: "relative",
      }}>
        <div style={{ fontSize: ".75rem", fontWeight: 700, color: "#566860", marginBottom: 10, textTransform: "uppercase", letterSpacing: ".08em" }}>
          Gift meal code
        </div>
        <div style={{
          font: "800 2rem/1 var(--display)", letterSpacing: ".1em",
          color: "#0A3B2C", marginBottom: 10,
        }}>
          {gift.code}
        </div>
        <div style={{ fontWeight: 700, fontSize: "1.1rem", color: "#14231C", marginBottom: 4 }}>
          {gift.mealName}
        </div>
        <div style={{ fontSize: ".9rem", color: "#566860" }}>
          {naira(gift.mealValue)} &middot; {gift.restaurantName}
        </div>

        <span style={{
          display: "inline-block", marginTop: 14,
          background: statusColor, borderRadius: 99,
          padding: "3px 14px", fontSize: ".82rem", fontWeight: 700, color: "#14231C",
        }}>
          {statusLabel}
        </span>
      </div>

      {/* Message */}
      {gift.message && (
        <div style={{
          background: "var(--surface)", borderRadius: 16, padding: 18,
          boxShadow: "0 2px 0 var(--line)", marginBottom: 24,
          fontStyle: "italic", color: "var(--muted)",
        }}>
          &ldquo;{gift.message}&rdquo;
          <div style={{ fontStyle: "normal", fontWeight: 700, color: "var(--text)", marginTop: 8 }}>
            &mdash; {gift.senderName}
          </div>
        </div>
      )}

      {/* Instructions */}
      {gift.status === "active" && !expired && (
        <div style={{
          background: "var(--bg)", borderRadius: 16, padding: 18,
          marginBottom: 20, textAlign: "left",
        }}>
          <p style={{ fontWeight: 700, marginBottom: 8 }}>How to collect your meal</p>
          <ol style={{ margin: 0, paddingLeft: 20, color: "var(--muted)", lineHeight: 1.8 }}>
            <li>Go to <strong>{gift.restaurantName}</strong></li>
            <li>Show this page or the code <strong>{gift.code}</strong> to the cashier</li>
            <li>Enjoy your meal</li>
          </ol>
        </div>
      )}

      {gift.expiresAt && gift.status !== "redeemed" && (
        <p className="note">
          {expired ? "This gift has expired." : `Valid until ${gift.expiresAt.toLocaleDateString("en-NG", { day: "numeric", month: "long", year: "numeric" })}.`}
        </p>
      )}

      <p style={{ marginTop: 20 }}>
        <a className="lnk" href="/">ChopTask</a>
      </p>
    </main>
  );
}

import { db } from "@/lib/db";
import { tasks } from "@/lib/schema";
import { desc, eq } from "drizzle-orm";
import Link from "next/link";

export const dynamic = "force-dynamic";

const naira = (n: number) => "\u20A6" + n.toLocaleString("en-NG");

export default async function FreeMealsPage() {
  const rows = await db
    .select()
    .from(tasks)
    .where(eq(tasks.isFree, "yes"))
    .orderBy(desc(tasks.createdAt));

  const live = rows.filter((t) => t.status === "live");
  const ended = rows.filter((t) => t.status === "ended");

  return (
    <main>
      {/* Hero */}
      <header style={{
        background: "#FFC93C",
        color: "#14231C",
        position: "relative",
        overflow: "hidden",
        padding: "64px 20px 72px",
        textAlign: "center",
      }}>
        {/* Dot pattern */}
        <svg aria-hidden="true" style={{
          position: "absolute", inset: 0, width: "100%", height: "100%",
          opacity: 0.12, pointerEvents: "none",
        }}>
          <defs>
            <pattern id="dots" x="0" y="0" width="24" height="24" patternUnits="userSpaceOnUse">
              <circle cx="4" cy="4" r="2" fill="#14231C" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#dots)" />
        </svg>

        {/* Illustrated bowl - pure SVG, no emoji */}
        <div style={{ position: "relative", marginBottom: 24 }}>
          <svg width="110" height="90" viewBox="0 0 110 90" fill="none"
            xmlns="http://www.w3.org/2000/svg" aria-hidden="true"
            style={{ margin: "0 auto", display: "block" }}>
            {/* Steam */}
            <path d="M38 18 Q40 10 38 2" stroke="#0A3B2C" strokeWidth="2.5" strokeLinecap="round" fill="none" opacity=".5"/>
            <path d="M55 14 Q57 6 55 0" stroke="#0A3B2C" strokeWidth="2.5" strokeLinecap="round" fill="none" opacity=".5"/>
            <path d="M72 18 Q70 10 72 2" stroke="#0A3B2C" strokeWidth="2.5" strokeLinecap="round" fill="none" opacity=".5"/>
            {/* Shadow */}
            <ellipse cx="55" cy="52" rx="46" ry="12" fill="#0A3B2C" opacity=".15"/>
            {/* Bowl body */}
            <path d="M12 46 Q14 80 55 82 Q96 80 98 46 Z" fill="#0A3B2C"/>
            {/* Food */}
            <path d="M20 50 Q30 44 55 46 Q80 44 90 50 Q88 72 55 74 Q22 72 20 50Z" fill="#F2F5EC"/>
            {/* Jollof layer */}
            <ellipse cx="55" cy="50" rx="30" ry="8" fill="#E5352B" opacity=".7"/>
            {/* Rim dark */}
            <ellipse cx="55" cy="46" rx="43" ry="10" fill="#14231C" opacity=".9"/>
            {/* Rim highlight */}
            <ellipse cx="55" cy="46" rx="43" ry="10" fill="#FFC93C" opacity=".3"/>
          </svg>
        </div>

        <h1 style={{
          font: "800 clamp(2.4rem,9vw,4rem)/1.05 var(--display)",
          letterSpacing: "-.02em", margin: "0 0 14px",
          position: "relative", color: "#0A3B2C",
        }}>
          Free Meals
        </h1>
        <p style={{
          fontSize: "1.15rem", color: "rgba(10,59,44,.75)", maxWidth: "42ch",
          margin: "0 auto 10px", position: "relative", fontWeight: 500,
        }}>
          Generous people are funding these. No task, no survey. Find a free meal near you.
        </p>
        <p style={{ color: "rgba(10,59,44,.55)", fontSize: ".9rem", position: "relative" }}>
          {live.length} free meal{live.length === 1 ? "" : "s"} available right now
        </p>
      </header>

      {/* Yellow-to-bg edge */}
      <div style={{
        height: 14,
        background: "radial-gradient(circle at 10px 14px, #FFC93C 10px, transparent 10.5px) 0 0 / 20px 14px repeat-x",
      }} aria-hidden="true" />

      <section>
        <div className="wrap">
          {live.length === 0 ? (
            <div style={{ padding: "80px 0", textAlign: "center" }}>
              <div style={{ fontSize: "3rem", marginBottom: 16, color: "var(--muted)" }}>
                <svg width="64" height="64" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" style={{ margin: "0 auto", display: "block" }}>
                  <circle cx="32" cy="32" r="30" stroke="#D5DECC" strokeWidth="3" fill="none"/>
                  <path d="M20 34 Q24 28 32 30 Q40 28 44 34 Q42 46 32 48 Q22 46 20 34Z" fill="#F2F5EC" stroke="#D5DECC" strokeWidth="2"/>
                  <ellipse cx="32" cy="34" rx="12" ry="5" fill="#D5DECC" opacity=".6"/>
                  <path d="M26 22 Q28 18 26 14" stroke="#D5DECC" strokeWidth="2" strokeLinecap="round" fill="none"/>
                  <path d="M32 20 Q34 16 32 12" stroke="#D5DECC" strokeWidth="2" strokeLinecap="round" fill="none"/>
                  <path d="M38 22 Q36 18 38 14" stroke="#D5DECC" strokeWidth="2" strokeLinecap="round" fill="none"/>
                </svg>
              </div>
              <p style={{ fontSize: "1.3rem", fontWeight: 700, marginBottom: 8 }}>
                No free meals right now.
              </p>
              <p className="sub">Check back soon, or be the first to give.</p>
              <Link className="btn" href="/post" style={{ marginTop: 20, display: "inline-flex" }}>
                Fund free meals
              </Link>
            </div>
          ) : (
            <div style={{
              display: "grid", gap: 20,
              gridTemplateColumns: "repeat(auto-fill,minmax(min(100%,360px),1fr))",
              marginTop: 8,
            }}>
              {live.map((t) => <FreeMealCard key={t.id} t={t} />)}
            </div>
          )}

          {/* Past meals */}
          {ended.length > 0 && (
            <div style={{ marginTop: 56 }}>
              <h2 style={{ fontSize: "1.5rem", marginBottom: 6 }}>Past free meals</h2>
              <p className="sub">These have ended but the givers deserve the recognition.</p>
              <div style={{ display: "grid", gap: 14 }}>
                {ended.map((t) => (
                  <div key={t.id} style={{
                    background: "var(--surface)", borderRadius: 16, padding: "16px 20px",
                    display: "flex", justifyContent: "space-between", alignItems: "center",
                    gap: 12, flexWrap: "wrap", boxShadow: "0 2px 0 var(--line)", opacity: 0.75,
                  }}>
                    <div>
                      <strong>{t.eventName || t.title}</strong>
                      <span className="by" style={{ display: "block", marginTop: 2 }}>
                        By {t.sponsor}
                        {t.freeMealRestaurant && ` at ${t.freeMealRestaurant}`}
                        {` · ${t.mealsTotal} meal${t.mealsTotal === 1 ? "" : "s"} given`}
                      </span>
                    </div>
                    <Link href={`/sponsors/${encodeURIComponent(t.sponsor)}`} className="btn sm out">
                      See donor
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>
      </section>
    </main>
  );
}

type FreeMealCardProps = {
  id: number; eventName: string | null; title: string; sponsor: string;
  freeMealRestaurant: string | null; donorMessage: string | null;
  mealsLeft: number; mealsTotal: number; rewardPerPerson: number;
  reference: string | null;
};

function FreeMealCard({ t }: { t: FreeMealCardProps }) {
  const claimed = t.mealsTotal - t.mealsLeft;
  const pct = t.mealsTotal > 0 ? Math.round((claimed / t.mealsTotal) * 100) : 0;

  return (
    <article style={{
      background: "var(--surface)", borderRadius: 20, overflow: "hidden",
      boxShadow: "0 2px 0 var(--line), 0 14px 26px -18px rgba(10,59,44,.4)",
      display: "flex", flexDirection: "column",
    }}>
      {/* Yellow header band */}
      <div style={{ background: "linear-gradient(135deg,#FFE08A 0%,#FFC93C 100%)", padding: "20px 20px 16px" }}>
        <div style={{ fontSize: ".75rem", fontWeight: 700, color: "#566860", marginBottom: 6, textTransform: "uppercase", letterSpacing: ".06em" }}>
          Free Meal
        </div>
        <h3 style={{ font: "800 1.2rem/1.15 var(--display)", margin: "0 0 4px", color: "#14231C" }}>
          {t.eventName || t.title}
        </h3>
        {t.freeMealRestaurant && (
          <p style={{ margin: 0, fontSize: ".9rem", color: "#566860" }}>
            {t.freeMealRestaurant}
          </p>
        )}
      </div>

      {/* Body */}
      <div style={{ padding: "16px 20px 20px", display: "flex", flexDirection: "column", gap: 12, flex: 1 }}>
        {t.donorMessage && (
          <p style={{ margin: 0, fontSize: ".92rem", color: "var(--muted)", fontStyle: "italic", lineHeight: 1.5 }}>
            &quot;{t.donorMessage}&quot;
          </p>
        )}

        {/* Progress */}
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: ".85rem", color: "var(--muted)", marginBottom: 6 }}>
            <span>{t.mealsLeft} of {t.mealsTotal} meals still available</span>
            <span>{naira(t.rewardPerPerson)} each</span>
          </div>
          <div className="bar"><i style={{ width: `${pct}%` }} /></div>
        </div>

        {t.reference && (
          <p style={{ margin: 0, fontSize: ".8rem", color: "var(--muted)" }}>Ref: {t.reference}</p>
        )}

        {/* Buttons */}
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: "auto" }}>
          <Link href={`/task/${t.id}`} className="btn sm dark" style={{ flex: "1 1 140px" }}>
            Claim free meal
          </Link>
          <Link href={`/sponsors/${encodeURIComponent(t.sponsor)}`} className="btn sm out" style={{ flex: "1 1 100px" }}>
            See donor
          </Link>
        </div>
      </div>
    </article>
  );
}

import { getSessionUser } from "@/lib/auth";
import SponsorFormInline from "@/components/SponsorFormInline";

export const dynamic = "force-dynamic";

export default async function PostPage() {
  const user = await getSessionUser();
  const me = user ? { name: user.name } : null;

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
            margin: "0 0 14px",
          }}>
            Post a task or fund free meals
          </h1>
          <p style={{
            color: "rgba(244,247,238,.8)",
            fontSize: "1.05rem",
            margin: 0,
            maxWidth: "48ch",
          }}>
            Anyone can give on ChopTask. Post a task people complete for a reward,
            or fund free meals at a restaurant you choose.
          </p>
        </div>
      </header>
      <div className="edge" aria-hidden="true" />

      <section>
        <div className="wrap" style={{ maxWidth: 640 }}>

          {/* What you can do */}
          <div style={{
            display: "grid",
            gap: 12,
            gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 280px), 1fr))",
            marginBottom: 32,
          }}>
            <div style={{
              background: "var(--surface)", borderRadius: 16, padding: "16px 18px",
              boxShadow: "0 2px 0 var(--line)", display: "flex", gap: 14, alignItems: "flex-start",
            }}>
              <div style={{
                width: 44, height: 44, borderRadius: 12, background: "#BFE5CD",
                display: "grid", placeItems: "center", fontSize: "1.3rem", flexShrink: 0,
              }}>
                📋
              </div>
              <div>
                <strong style={{ display: "block", marginBottom: 4 }}>Task with reward</strong>
                <p style={{ margin: 0, fontSize: ".88rem", color: "var(--muted)", lineHeight: 1.5 }}>
                  People complete your task and earn a meal ticket or cash. You approve every proof.
                </p>
              </div>
            </div>
            <div style={{
              background: "var(--surface)", borderRadius: 16, padding: "16px 18px",
              boxShadow: "0 2px 0 var(--line)", display: "flex", gap: 14, alignItems: "flex-start",
            }}>
              <div style={{
                width: 44, height: 44, borderRadius: 12, background: "#FFD9A8",
                display: "grid", placeItems: "center", fontSize: "1.3rem", flexShrink: 0,
              }}>
                🍛
              </div>
              <div>
                <strong style={{ display: "block", marginBottom: 4 }}>Free meal gift</strong>
                <p style={{ margin: 0, fontSize: ".88rem", color: "var(--muted)", lineHeight: 1.5 }}>
                  Fund meals at a specific restaurant. People collect by showing a CHOP code. No task needed.
                </p>
              </div>
            </div>
          </div>

          {/* The form */}
          <div style={{
            background: "var(--forest)", borderRadius: 28, padding: "28px 24px",
            marginBottom: 32,
          }}>
            <SponsorFormInline initialMe={me} />
          </div>

          {/* Recognition note */}
          <p className="note" style={{ textAlign: "center" }}>
            Top givers are recognised on the{" "}
            <a href="/giveaways" style={{ color: "var(--forest)", fontWeight: 700 }}>Free Meals page</a>.
          </p>
        </div>
      </section>
    </main>
  );
}

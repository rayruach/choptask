import { db } from "@/lib/db";
import { restaurants, tasks, menuItems } from "@/lib/schema";
import { desc, eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import Link from "next/link";
import GiftMealButton from "./GiftMealButton";

export const dynamic = "force-dynamic";

const naira = (n: number) => "\u20A6" + n.toLocaleString("en-NG");

export default async function RestaurantProfilePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const rows = await db.select().from(restaurants)
    .where(eq(restaurants.slug, slug)).limit(1);
  const rest = rows[0];
  if (!rest || rest.status !== "verified") notFound();

  // Menu items from the database (restaurant adds these in their dashboard)
  const dbItems = await db.select().from(menuItems)
    .where(eq(menuItems.restaurantId, rest.id));
  const liveItems = dbItems.filter((m) => m.available === "yes");

  // Fall back to seed JSON menu if restaurant has not added items yet
  let fallbackMenu: { name: string; price: number; description: null; imageUrl: null }[] = [];
  if (liveItems.length === 0 && rest.menu) {
    try {
      const parsed: { name: string; price: number }[] = JSON.parse(rest.menu);
      fallbackMenu = parsed.map((m) => ({ ...m, description: null, imageUrl: null }));
    } catch { fallbackMenu = []; }
  }

  const displayMenu = liveItems.length > 0
    ? liveItems.map((m) => ({ name: m.name, price: m.price, description: m.description, imageUrl: m.imageUrl }))
    : fallbackMenu;

  // Live tasks anywhere (all states for now)
  const liveTasks = await db.select().from(tasks)
    .where(eq(tasks.status, "live"))
    .orderBy(desc(tasks.createdAt))
    .limit(4);

  const svcs = rest.services.split(",");
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    rest.name + ", " + rest.address + ", " + rest.area + ", " + rest.city
  )}`;

  // Build a simple menu structure for the gift button
  const giftMenu = displayMenu.map((m) => ({ name: m.name, price: m.price }));

  return (
    <main>
      {/* Hero */}
      <header style={{
        background: "var(--forest)", color: "var(--onforest)",
        padding: "48px 20px 56px", overflow: "hidden",
      }}>
        <div className="wrap">
          <Link href="/eat" style={{ color: "rgba(244,247,238,.65)", fontSize: ".9rem", fontWeight: 600, textDecoration: "none", display: "inline-block", marginBottom: 16 }}>
            &larr; All restaurants
          </Link>
          <h1 style={{ font: "800 clamp(1.9rem,7vw,3rem)/1.05 var(--display)", letterSpacing: "-.02em", margin: "0 0 10px" }}>
            {rest.name}
          </h1>
          <p style={{ color: "rgba(244,247,238,.75)", margin: "0 0 6px" }}>
            {rest.cuisine || "Restaurant"} &middot; {rest.area}, {rest.city}, {rest.state}
          </p>
          <p style={{ color: "rgba(244,247,238,.65)", margin: "0 0 20px", fontSize: ".95rem" }}>
            {rest.address}
          </p>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            {rest.phone && (
              <a href={`tel:${rest.phone}`} className="btn sm ghost">{rest.phone}</a>
            )}
            <a href={mapsUrl} target="_blank" rel="noopener" className="btn sm ghost">
              View on the map
            </a>
          </div>
        </div>
      </header>
      <div className="edge" aria-hidden="true" />

      <section>
        <div className="wrap" style={{ display: "grid", gap: 32 }}>

          {/* Info cards */}
          <div style={{ display: "grid", gap: 16, gridTemplateColumns: "repeat(auto-fill,minmax(200px,1fr))" }}>
            <div style={{ background: "var(--surface)", borderRadius: 16, padding: 20, boxShadow: "0 2px 0 var(--line)" }}>
              <div style={{ fontSize: ".8rem", fontWeight: 700, color: "var(--muted)", marginBottom: 6, textTransform: "uppercase", letterSpacing: ".06em" }}>Hours</div>
              <div style={{ fontWeight: 700 }}>Open {rest.hours}</div>
            </div>
            <div style={{ background: "var(--surface)", borderRadius: 16, padding: 20, boxShadow: "0 2px 0 var(--line)" }}>
              <div style={{ fontSize: ".8rem", fontWeight: 700, color: "var(--muted)", marginBottom: 6, textTransform: "uppercase", letterSpacing: ".06em" }}>Services</div>
              <div className="pills">{svcs.map((s) => <span key={s}>{s}</span>)}</div>
            </div>
          </div>

          {/* Menu */}
          {displayMenu.length > 0 && (
            <div>
              <h2 style={{ fontSize: "1.5rem", marginBottom: 16 }}>Menu</h2>
              <div style={{ display: "grid", gap: 16, gridTemplateColumns: "repeat(auto-fill,minmax(min(100%,260px),1fr))" }}>
                {displayMenu.map((item, i) => (
                  <div key={i} style={{
                    background: "var(--surface)", borderRadius: 16, overflow: "hidden",
                    boxShadow: "0 2px 0 var(--line)",
                  }}>
                    {item.imageUrl ? (
                      <img src={item.imageUrl} alt={item.name}
                        style={{ width: "100%", height: 180, objectFit: "cover", display: "block" }} />
                    ) : (
                      <div style={{ width: "100%", height: 100, background: "var(--bg)", display: "grid", placeItems: "center", color: "var(--muted)", fontSize: ".85rem" }}>
                        No photo yet
                      </div>
                    )}
                    <div style={{ padding: "12px 16px" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <strong>{item.name}</strong>
                        <span style={{ fontWeight: 800, fontFamily: "var(--display)", color: "var(--forest)", fontSize: "1.05rem" }}>
                          {naira(item.price)}
                        </span>
                      </div>
                      {item.description && (
                        <p style={{ margin: "4px 0 0", fontSize: ".85rem", color: "var(--muted)" }}>{item.description}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Send a gift meal */}
          <div style={{ background: "var(--forest)", color: "var(--onforest)", borderRadius: 20, padding: "28px 24px" }}>
            <h2 style={{ font: "800 1.5rem/1.1 var(--display)", margin: "0 0 10px", color: "var(--yellow)" }}>
              Send a gift meal here
            </h2>
            <p style={{ color: "rgba(244,247,238,.8)", margin: "0 0 20px", maxWidth: "44ch" }}>
              Pay for a meal for someone you care about. They collect it here by showing a GIFT code.
            </p>
            <GiftMealButton restaurant={{ id: rest.id, name: rest.name }} menu={giftMenu} />
          </div>

          {/* Active tasks */}
          {liveTasks.length > 0 && (
            <div>
              <h2 style={{ fontSize: "1.5rem", marginBottom: 6 }}>Earn a meal here</h2>
              <p className="sub">Complete any of these tasks and your reward covers a meal at {rest.name}.</p>
              <div className="tasks" style={{ marginTop: 16 }}>
                {liveTasks.map((t) => (
                  <article className="tk" key={t.id}>
                    <div className={`stub k-${t.kind}`} aria-hidden="true">{t.emoji}</div>
                    <div className="tb">
                      <h3>{t.title}</h3>
                      <div className="by">By {t.sponsor}</div>
                      <div className="pills">
                        <span>{t.minutes} min</span>
                        <span>{naira(t.rewardPerPerson)}</span>
                      </div>
                      <Link className="btn sm" href={`/task/${t.id}`}>Do this task</Link>
                    </div>
                  </article>
                ))}
              </div>
              <p style={{ marginTop: 16 }}>
                <Link href="/tasks" className="btn out sm">See all tasks</Link>
              </p>
            </div>
          )}

        </div>
      </section>
    </main>
  );
}

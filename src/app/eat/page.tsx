import { db } from "@/lib/db";
import { restaurants } from "@/lib/schema";
import { eq } from "drizzle-orm";
import EatGrid from "./EatGrid";

export const dynamic = "force-dynamic";

export default async function EatPage() {
  const rows = await db.select().from(restaurants).where(eq(restaurants.status, "verified"));
  return (
    <main>
      <header style={{
        background: "var(--forest)", color: "var(--onforest)",
        padding: "48px 20px 56px",
      }}>
        <div className="wrap">
          <h1 style={{ font: "800 clamp(2rem,7vw,3.2rem)/1.05 var(--display)", letterSpacing: "-.02em", margin: "0 0 12px" }}>
            Where to eat
          </h1>
          <p style={{ color: "rgba(244,247,238,.8)", fontSize: "1.05rem", margin: 0, maxWidth: "44ch" }}>
            Find a partner restaurant near you. Use your meal code, send a gift meal, or just check the menu.
          </p>
        </div>
      </header>
      <div className="edge" aria-hidden="true" />
      <section>
        <div className="wrap">
          <EatGrid restaurants={rows.map((r) => ({
            id: r.id,
            slug: r.slug || String(r.id),
            name: r.name,
            state: r.state,
            city: r.city,
            area: r.area,
            address: r.address,
            phone: r.phone,
            cuisine: r.cuisine,
            hours: r.hours,
            meal: r.meal,
            services: r.services,
          }))} />
        </div>
      </section>
    </main>
  );
}

import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { restaurants, menuItems, users } from "@/lib/schema";
import { getSessionUser } from "@/lib/auth";
import MenuBuilder from "./MenuBuilder";
import LogoutButton from "./LogoutButton";
import PaymentDetails from "./PaymentDetails";

export const dynamic = "force-dynamic";

export default async function RestaurantDashboard() {
  const user = await getSessionUser();
  if (!user) redirect("/login?next=/restaurant-dashboard");

  // Find the restaurant linked to this user's phone
  const userRow = await db.select({ phone: users.phone }).from(users).where(eq(users.id, user.id)).limit(1);
  const phone = userRow[0]?.phone;

  const restRows = phone
    ? await db.select().from(restaurants).where(eq(restaurants.phone, phone)).limit(1)
    : [];
  const rest = restRows[0];

  if (!rest) {
    return (
      <main className="wrap page">
        <h2>No restaurant found</h2>
        <p className="sub">Your account is not linked to a verified restaurant yet. We will contact you once your application is approved.</p>
        <a className="btn dark" href="/eat/apply" style={{ marginTop: 16, display: "inline-flex" }}>Apply to list your restaurant</a>
      </main>
    );
  }

  if (rest.status !== "verified") {
    return (
      <main className="wrap page">
        <h2>Application pending</h2>
        <p className="sub">Your restaurant <b>{rest.name}</b> is being reviewed. We will contact you on {phone} once it is approved.</p>
      </main>
    );
  }

  const items = await db.select().from(menuItems).where(eq(menuItems.restaurantId, rest.id));

  return (
    <main className="wrap dash">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12, marginBottom: 24 }}>
        <div>
          <h2 style={{ margin: 0 }}>{rest.name}</h2>
          <p className="sub" style={{ margin: 0 }}>{rest.area}, {rest.city}</p>
        </div>
        <LogoutButton />
      </div>

      <div className="dg" style={{ marginTop: 24 }}>
        <div className="dc wide">
          <MenuBuilder
            restaurantId={rest.id}
            initialItems={items.map((i) => ({
              id: i.id,
              name: i.name,
              price: i.price,
              description: i.description,
              imageUrl: i.imageUrl,
              available: i.available,
            }))}
          />
        </div>
        <div className="dc">
          <PaymentDetails />
        </div>
      </div>
    </main>
  );
}

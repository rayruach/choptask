import { db } from "@/lib/db";
import { restaurants } from "@/lib/schema";
import { eq } from "drizzle-orm";
import RestaurantGrid from "@/components/RestaurantGrid";

export default async function RestaurantsPage({
  searchParams,
}: {
  searchParams: Promise<{ city?: string }>;
}) {
  const { city } = await searchParams;
  const rows = await db.select().from(restaurants).where(eq(restaurants.status, "verified"));
  return (
    <main className="wrap dash">
      <h2>Where to redeem</h2>
      <p className="sub">Pick your city, search by name, or filter by service.</p>
      <RestaurantGrid
        restaurants={rows.map((r) => ({ ...r }))}
        showPartnerBtn={true}
        defaultCity={city}
      />
    </main>
  );
}

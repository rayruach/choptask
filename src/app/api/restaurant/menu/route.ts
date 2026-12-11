import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { menuItems, restaurants, users } from "@/lib/schema";
import { getSessionUser } from "@/lib/auth";
import { uploadImage } from "@/lib/cloudinary";

// GET — fetch menu for the logged-in restaurant
export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "not_logged_in" }, { status: 401 });

  const restRows = await db.select().from(restaurants)
    .where(eq(restaurants.id, await getRestaurantId(user.id)))
    .limit(1);
  if (!restRows[0]) return NextResponse.json({ items: [] });

  const items = await db.select().from(menuItems)
    .where(eq(menuItems.restaurantId, restRows[0].id));
  return NextResponse.json({ items });
}

// POST — add a menu item
export async function POST(req: Request) {
  try {
    const user = await getSessionUser();
    if (!user) return NextResponse.json({ error: "not_logged_in" }, { status: 401 });

    const restId = await getRestaurantId(user.id);
    if (!restId) return NextResponse.json({ error: "No restaurant linked to your account." }, { status: 403 });

    const { name, price, description, imageDataUrl } = await req.json();
    if (!name || !price) return NextResponse.json({ error: "Name and price are required." }, { status: 400 });

    let imageUrl: string | null = null;
    if (imageDataUrl) {
      imageUrl = await uploadImage(imageDataUrl, "choptask/menu");
    }

    const item = await db.insert(menuItems).values({
      restaurantId: restId,
      name: String(name).slice(0, 100),
      price: Number(price),
      description: description ? String(description).slice(0, 300) : null,
      imageUrl,
    }).returning();

    return NextResponse.json({ ok: true, item: item[0] });
  } catch (err) {
    console.error("Menu add error:", err);
    return NextResponse.json({ error: "Something went wrong." }, { status: 500 });
  }
}

// PATCH — update a menu item
export async function PATCH(req: Request) {
  try {
    const user = await getSessionUser();
    if (!user) return NextResponse.json({ error: "not_logged_in" }, { status: 401 });

    const { id, name, price, description, available, imageDataUrl } = await req.json();
    if (!id) return NextResponse.json({ error: "Item ID required." }, { status: 400 });

    const restId = await getRestaurantId(user.id);
    const existing = await db.select().from(menuItems).where(eq(menuItems.id, Number(id))).limit(1);
    if (!existing[0] || existing[0].restaurantId !== restId) {
      return NextResponse.json({ error: "Not found." }, { status: 404 });
    }

    let imageUrl = existing[0].imageUrl;
    if (imageDataUrl) {
      imageUrl = await uploadImage(imageDataUrl, "choptask/menu");
    }

    await db.update(menuItems).set({
      ...(name && { name: String(name).slice(0, 100) }),
      ...(price && { price: Number(price) }),
      ...(description !== undefined && { description: description ? String(description).slice(0, 300) : null }),
      ...(available !== undefined && { available: available ? "yes" : "no" }),
      ...(imageUrl && { imageUrl }),
    }).where(eq(menuItems.id, Number(id)));

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Menu update error:", err);
    return NextResponse.json({ error: "Something went wrong." }, { status: 500 });
  }
}

// DELETE — remove a menu item
export async function DELETE(req: Request) {
  try {
    const user = await getSessionUser();
    if (!user) return NextResponse.json({ error: "not_logged_in" }, { status: 401 });

    const { id } = await req.json();
    const restId = await getRestaurantId(user.id);
    const existing = await db.select().from(menuItems).where(eq(menuItems.id, Number(id))).limit(1);
    if (!existing[0] || existing[0].restaurantId !== restId) {
      return NextResponse.json({ error: "Not found." }, { status: 404 });
    }

    await db.delete(menuItems).where(eq(menuItems.id, Number(id)));
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Menu delete error:", err);
    return NextResponse.json({ error: "Something went wrong." }, { status: 500 });
  }
}

async function getRestaurantId(userId: number): Promise<number> {
  // Find the restaurant whose owner matches this user's phone
  const userRow = await db.select({ phone: users.phone }).from(users).where(eq(users.id, userId)).limit(1);
  if (!userRow[0]?.phone) return 0;
  const restRow = await db.select({ id: restaurants.id })
    .from(restaurants)
    .limit(50); // scan for now — small table
  // Match by checking which restaurant was created by this user
  // We link restaurant to user via the users table phone
  const linked = await db.select({ id: restaurants.id }).from(restaurants)
    .where(eq(restaurants.phone, userRow[0].phone)).limit(1);
  return linked[0]?.id || 0;
}

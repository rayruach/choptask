import "dotenv/config";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

const client = postgres(process.env.DATABASE_URL!, { ssl: "require", max: 1 });
const db = drizzle(client, { schema });

function slugify(name: string) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

const TASKS = [
  { kind: "survey", type: "Survey", emoji: "📝", title: "5-minute campus food survey", sponsor: "FreshBite Foods", minutes: 5, meals: 40, location: null, state: "Lagos", steps: "Answer 10 questions about what you eat. Paste the confirmation text at the end." },
  { kind: "app", type: "App test", emoji: "📱", title: "Test a new savings app", sponsor: "KoboWise", minutes: 10, meals: 25, location: null, state: "Lagos", steps: "Install the app, make a test account, and upload a screenshot of the home screen." },
  { kind: "review", type: "Review", emoji: "⭐", title: "Review a phone accessory shop", sponsor: "GadgetHub NG", minutes: 6, meals: 30, location: null, state: "Lagos", steps: "Visit the shop page, leave an honest review, and send a screenshot." },
  { kind: "share", type: "Share", emoji: "📣", title: "Share our launch post", sponsor: "Sunrise Juice", minutes: 3, meals: 60, location: null, state: "Lagos", steps: "Repost the launch post on your story or feed and send the link." },
  { kind: "survey", type: "Survey", emoji: "📝", title: "Student transport survey", sponsor: "RideNaija", minutes: 7, meals: 35, location: null, state: "Lagos", steps: "Complete the short form and paste your completion ID." },
  { kind: "review", type: "Review", emoji: "⭐", title: "Review a local hair salon", sponsor: "Glow Studio", minutes: 5, meals: 22, location: null, state: "Lagos", steps: "Leave an honest review on the salon page and send a screenshot." },
  { kind: "share", type: "Share", emoji: "📣", title: "Follow and tag three friends", sponsor: "Bloom Skincare", minutes: 2, meals: 70, location: null, state: "Lagos", steps: "Follow the page, tag three friends on our post, and send a screenshot." },
  { kind: "other", type: "Other", emoji: "✨", title: "Name our new snack", sponsor: "Crunch Naija", minutes: 5, meals: 30, location: null, state: "Lagos", steps: "Send three name ideas for our new plantain chips and say why you like each one." },
  { kind: "gig", type: "Gig", emoji: "🛠️", title: "Fetch 2 bags of sachet water", sponsor: "Hostel Block 7", minutes: 15, meals: 5, location: "Block 7, River Valley Estate, Ojudu, Berger", state: "Lagos", steps: "Collect two bags of sachet water from the gate vendor to Block 7. Send a photo of the delivery at the door." },
  { kind: "gig", type: "Gig", emoji: "🛠️", title: "Pick up a waybill from the park", sponsor: "Sunrise Juice", minutes: 30, meals: 3, location: "Ojodu Berger motor park", state: "Lagos", steps: "Collect our waybill from the ABC transport desk and drop it at our shop on Ogidi Street. Send a photo of the receipt." },
  { kind: "gig", type: "Gig", emoji: "🛠️", title: "Refill a 12.5kg gas cylinder", sponsor: "Glow Studio", minutes: 45, meals: 4, location: "Glow Studio, 11 Ogidi Street, Ojudu", state: "Lagos", steps: "Take our gas cylinder to the refill station down the road and bring it back. Send a photo of the refill receipt." },
];

const RESTAURANTS = [
  {
    name: "Mama Put Kitchen", state: "Lagos", city: "Lagos", area: "Yaba",
    address: "14 Herbert Macaulay Way", phone: "08011111111",
    cuisine: "Nigerian", hours: "8am to 9pm",
    meal: "Jollof rice and chicken", emoji: "🍛", services: "Dine-in,Takeaway",
    menu: JSON.stringify([
      { name: "Jollof rice and chicken", price: 1500 },
      { name: "Fried rice and turkey", price: 1800 },
      { name: "Beans and plantain", price: 1000 },
      { name: "Egusi soup and swallow", price: 1600 },
    ]),
  },
  {
    name: "Campus Bukka", state: "Lagos", city: "Lagos", area: "Akoka",
    address: "Gate 2, University Road", phone: "08022222222",
    cuisine: "Student favourites", hours: "7am to 10pm",
    meal: "Rice, beans and plantain", emoji: "🍲", services: "Dine-in,Takeaway,Delivery",
    menu: JSON.stringify([
      { name: "Rice, beans and plantain", price: 1200 },
      { name: "Puff puff and custard", price: 500 },
      { name: "Noodles and egg", price: 800 },
      { name: "Ofada rice and stew", price: 1400 },
    ]),
  },
  {
    name: "Chicken Hub", state: "FCT", city: "Abuja", area: "Wuse 2",
    address: "22 Aminu Kano Crescent", phone: "08033333333",
    cuisine: "Grills and chicken", hours: "10am to 11pm",
    meal: "Quarter chicken and chips", emoji: "🍗", services: "Dine-in,Delivery",
    menu: JSON.stringify([
      { name: "Quarter chicken and chips", price: 2500 },
      { name: "Whole grilled chicken", price: 7000 },
      { name: "Chicken wings (6 pieces)", price: 3000 },
      { name: "Chicken sandwich", price: 2000 },
    ]),
  },
  {
    name: "Amala Spot", state: "Oyo", city: "Ibadan", area: "Bodija",
    address: "5 Bodija Market Road", phone: "08044444444",
    cuisine: "Yoruba dishes", hours: "9am to 8pm",
    meal: "Amala, ewedu and gbegiri", emoji: "🥘", services: "Dine-in,Takeaway",
    menu: JSON.stringify([
      { name: "Amala, ewedu and gbegiri", price: 1500 },
      { name: "Pounded yam and egusi", price: 1800 },
      { name: "Eba and okra soup", price: 1200 },
      { name: "Tuwo and miyan kuka", price: 1300 },
    ]),
  },
  {
    name: "Green Plate", state: "Lagos", city: "Lagos", area: "Surulere",
    address: "31 Adeniran Ogunsanya St", phone: "08055555555",
    cuisine: "Vegetarian", hours: "9am to 7pm",
    meal: "Veggie jollof and moi moi", emoji: "🥗", services: "Dine-in,Takeaway,Vegetarian",
    menu: JSON.stringify([
      { name: "Veggie jollof and moi moi", price: 1500 },
      { name: "Avocado and chickpea salad", price: 2000 },
      { name: "Vegetable fried rice", price: 1600 },
      { name: "Smoothie bowl", price: 1800 },
    ]),
  },
  {
    name: "Suya Stop", state: "FCT", city: "Abuja", area: "Garki",
    address: "8 Ahmadu Bello Way", phone: "08066666666",
    cuisine: "Suya and grills", hours: "4pm to midnight",
    meal: "Beef suya wrap", emoji: "🍢", services: "Takeaway,Delivery",
    menu: JSON.stringify([
      { name: "Beef suya (100g)", price: 1500 },
      { name: "Chicken suya (100g)", price: 1800 },
      { name: "Suya wrap", price: 2000 },
      { name: "Kilishi (50g)", price: 2500 },
    ]),
  },
];

async function main() {
  const hash = await bcrypt.hash("password123", 10);
  const businessIds: Record<string, number> = {};

  for (const t of TASKS) {
    if (!businessIds[t.sponsor]) {
      const slug = t.sponsor.toLowerCase().replace(/[^a-z0-9]+/g, "");
      const email = `hello@${slug}.ng`;
      const existing = await db.select({ id: schema.users.id }).from(schema.users).where(eq(schema.users.email, email)).limit(1);
      if (existing.length) {
        businessIds[t.sponsor] = existing[0].id;
      } else {
        const created = await db.insert(schema.users).values({
          type: "user", name: t.sponsor, email, passwordHash: hash,
        }).returning({ id: schema.users.id });
        businessIds[t.sponsor] = created[0].id;
      }
    }
    const exists = await db.select({ id: schema.tasks.id }).from(schema.tasks).where(eq(schema.tasks.title, t.title)).limit(1);
    if (!exists.length) {
      await db.insert(schema.tasks).values({
        kind: t.kind, type: t.type, emoji: t.emoji, title: t.title,
        sponsor: t.sponsor, steps: t.steps, location: t.location,
        state: t.state, minutes: t.minutes,
        businessId: businessIds[t.sponsor],
        mealsTotal: t.meals, mealsLeft: t.meals, status: "live",
      });
    }
  }

  for (const r of RESTAURANTS) {
    const exists = await db.select({ id: schema.restaurants.id }).from(schema.restaurants).where(eq(schema.restaurants.name, r.name)).limit(1);
    if (!exists.length) {
      await db.insert(schema.restaurants).values({
        ...r,
        slug: slugify(`${r.name}-${r.area}`),
        status: "verified",
      });
    }
  }
  console.log("Seed complete.");
}

main().then(() => client.end()).catch((e) => { console.error(e); process.exit(1); });

import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { users } from "@/lib/schema";
import { getSessionUser } from "@/lib/auth";
import { MEAL_PRICE_MIN, platformFee } from "@/lib/constants";
import { initializePayment } from "@/lib/paystack";
import { eq } from "drizzle-orm";

const KINDS: Record<string, { type: string; emoji: string }> = {
  survey:   { type: "Survey",    emoji: "📝" },
  app:      { type: "App test",  emoji: "📱" },
  review:   { type: "Review",    emoji: "⭐" },
  share:    { type: "Share",     emoji: "📣" },
  freemeal: { type: "Free Meal", emoji: "🍛" },
  other:    { type: "Other",     emoji: "✨" },
  gig:      { type: "Gig",       emoji: "🛠️" },
};

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "not_logged_in" }, { status: 401 });

  const {
    kind, title, steps, location, minutes, meals, rewardPerPerson,
    isFree, eventName, freeMealRestaurant, donorMessage,
  } = await req.json();

  const n = Number(meals);
  const reward = Number(rewardPerPerson) || 1500;
  const taskKind = isFree ? "freemeal" : (KINDS[kind] ? kind : "other");

  // Validation — all done before touching the DB
  if (!n || n < 1) return NextResponse.json({ error: "Post at least 1 reward." }, { status: 400 });
  if (reward < MEAL_PRICE_MIN) return NextResponse.json({ error: `Minimum reward is \u20A6${MEAL_PRICE_MIN} per person.` }, { status: 400 });

  if (taskKind === "freemeal") {
    if (!eventName?.trim()) return NextResponse.json({ error: "Add an event name." }, { status: 400 });
    if (!freeMealRestaurant?.trim()) return NextResponse.json({ error: "Say which restaurant will serve the meals." }, { status: 400 });
  } else {
    if (!title?.trim() || !steps?.trim()) return NextResponse.json({ error: "Add a title and steps." }, { status: 400 });
    if (taskKind === "gig" && !location?.trim()) return NextResponse.json({ error: "Say where the gig happens." }, { status: 400 });
  }

  const fee = platformFee(reward);
  const totalNaira = n * reward + fee;
  const totalKobo = totalNaira * 100;

  // Unique payment reference — this is all we store until payment clears
  const payRef = `CT-${Date.now()}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
  const taskRef = `CHOP-T${Date.now().toString().slice(-6)}`;

  const finalTitle = taskKind === "freemeal" ? eventName.trim() : title?.trim();
  const finalSteps = taskKind === "freemeal"
    ? "Free meal. No task required. Show your CHOP code at the restaurant to collect your meal."
    : steps?.trim();

  // Get poster email for Paystack
  const bizRows = await db.select({ email: users.email, phone: users.phone })
    .from(users).where(eq(users.id, user.id)).limit(1);
  const paystackEmail = bizRows[0]?.email
    || `${(bizRows[0]?.phone || "0").replace(/\D/g, "")}@choptask.pay`;

  const appUrl = process.env.APP_URL || "http://localhost:3000";

  // Initialize Paystack — NO task row created yet
  // All task data lives in metadata; the webhook creates it after payment succeeds
  const payment = await initializePayment({
    email: paystackEmail,
    amountKobo: totalKobo,
    reference: payRef,
    callbackUrl: `${appUrl}/api/payments/verify?ref=${payRef}`,
    metadata: {
      type: "task_payment",
      posterId: user.id,
      posterName: user.name,
      taskRef,
      taskKind,
      taskType: KINDS[taskKind].type,
      taskEmoji: KINDS[taskKind].emoji,
      title: String(finalTitle).slice(0, 120),
      steps: String(finalSteps).slice(0, 500),
      location: taskKind === "gig" ? String(location || "").slice(0, 200) : null,
      minutes: taskKind === "freemeal" ? 1 : Math.max(1, Math.min(240, Number(minutes) || 10)),
      mealsTotal: n,
      reward,
      isFree: !!isFree,
      eventName: taskKind === "freemeal" ? eventName.trim() : null,
      freeMealRestaurant: taskKind === "freemeal" ? freeMealRestaurant.trim() : null,
      donorMessage: donorMessage?.trim() || null,
    },
  });

  return NextResponse.json({
    ok: true,
    taskRef,
    paymentUrl: payment.authorization_url,
    reference: payRef,
    totalNaira,
  });
}

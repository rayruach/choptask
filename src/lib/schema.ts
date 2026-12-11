import { pgTable, serial, text, integer, timestamp, uniqueIndex } from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  type: text("type").notNull(), // "user" | "business" | "restaurant"
  name: text("name").notNull(),
  phone: text("phone"),
  email: text("email"),
  passwordHash: text("password_hash").notNull(),
  bankName: text("bank_name"),
  bankNumber: text("bank_number"),
  bankAccount: text("bank_account"),
  paystackRecipientCode: text("paystack_recipient_code"),
  passwordResetToken: text("password_reset_token"),
  passwordResetExpiry: timestamp("password_reset_expiry"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (t) => [
  uniqueIndex("users_phone_idx").on(t.phone),
  uniqueIndex("users_email_idx").on(t.email),
]);

export const tasks = pgTable("tasks", {
  id: serial("id").primaryKey(),
  businessId: integer("business_id").notNull().references(() => users.id),
  kind: text("kind").notNull(),
  type: text("type").notNull(),
  emoji: text("emoji").notNull(),
  title: text("title").notNull(),
  sponsor: text("sponsor").notNull(),
  steps: text("steps").notNull(),
  location: text("location"),
  state: text("state"),   // Nigerian state e.g. "Lagos"
  minutes: integer("minutes").notNull().default(5),
  mealsTotal: integer("meals_total").notNull(),
  mealsLeft: integer("meals_left").notNull(),
  rewardPerPerson: integer("reward_per_person").notNull().default(1500),
  reference: text("reference"),
  paystackReference: text("paystack_reference"),
  paidAt: timestamp("paid_at"),
  isFree: text("is_free").notNull().default("no"),
  eventName: text("event_name"),
  freeMealRestaurant: text("free_meal_restaurant"),
  donorMessage: text("donor_message"),
  status: text("status").notNull().default("pending"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const submissions = pgTable("submissions", {
  id: serial("id").primaryKey(),
  taskId: integer("task_id").notNull().references(() => tasks.id),
  userId: integer("user_id").notNull().references(() => users.id),
  proof: text("proof").notNull(),
  status: text("status").notNull().default("pending"),
  disputed: text("disputed").notNull().default("no"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const rewards = pgTable("rewards", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  submissionId: integer("submission_id").notNull().references(() => submissions.id).unique(),
  taskTitle: text("task_title").notNull(),
  sponsor: text("sponsor").notNull(),
  status: text("status").notNull().default("ready"), // ready | ticket | anyRestaurant | cash | redeemed | expired
  // Partner restaurant (ticket / CHOP code)
  code: text("code"),
  restaurant: text("restaurant"),
  cashTo: text("cash_to"),
  // Any restaurant bank transfer flow
  anyRestaurantName: text("any_restaurant_name"),
  anyRestaurantBank: text("any_restaurant_bank"),
  anyRestaurantBankCode: text("any_restaurant_bank_code"),
  anyRestaurantAccountNumber: text("any_restaurant_account_number"),
  anyRestaurantAccountName: text("any_restaurant_account_name"),
  mealPhotoUrl: text("meal_photo_url"),
  mealPhotoDeadline: timestamp("meal_photo_deadline"),
  transferReference: text("transfer_reference"),
  transferStatus: text("transfer_status"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const restaurants = pgTable("restaurants", {
  id: serial("id").primaryKey(),
  slug: text("slug"),
  name: text("name").notNull(),
  state: text("state").notNull().default("Lagos"),
  city: text("city").notNull(),
  area: text("area").notNull(),
  address: text("address").notNull(),
  phone: text("phone"),
  cuisine: text("cuisine").notNull(),
  hours: text("hours").notNull(),
  meal: text("meal").notNull(),
  menu: text("menu"),
  emoji: text("emoji").notNull(),
  services: text("services").notNull().default("Dine-in,Takeaway"),
  // Bank details for direct transfer payments
  bankName: text("bank_name"),
  bankCode: text("bank_code"),
  bankAccountNumber: text("bank_account_number"),
  bankAccountName: text("bank_account_name"),
  paystackRecipientCode: text("paystack_recipient_code"),
  status: text("status").notNull().default("verified"),
});

// Menu items for each restaurant — managed from the restaurant dashboard
export const menuItems = pgTable("menu_items", {
  id: serial("id").primaryKey(),
  restaurantId: integer("restaurant_id").notNull().references(() => restaurants.id),
  name: text("name").notNull(),
  price: integer("price").notNull(),       // naira
  description: text("description"),
  imageUrl: text("image_url"),             // Vercel Blob or Cloudinary URL
  available: text("available").notNull().default("yes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Private gift meals — not public, sent directly to a recipient
export const giftMeals = pgTable("gift_meals", {
  id: serial("id").primaryKey(),
  code: text("code").notNull().unique(), // GIFT-XXXXXX
  senderId: integer("sender_id").references(() => users.id), // null if sent without account
  senderName: text("sender_name").notNull(),
  senderPhone: text("sender_phone"),
  restaurantId: integer("restaurant_id").references(() => restaurants.id),
  restaurantName: text("restaurant_name").notNull(),
  mealName: text("meal_name").notNull(),
  mealValue: integer("meal_value").notNull(),   // naira
  message: text("message"),                      // personal note to recipient
  recipientHint: text("recipient_hint"),          // "for Amaka" - shows on gift page
  paystackReference: text("paystack_reference"),
  status: text("status").notNull().default("awaiting_payment"), // awaiting_payment | active | redeemed | expired
  paidAt: timestamp("paid_at"),
  redeemedAt: timestamp("redeemed_at"),
  expiresAt: timestamp("expires_at"),             // 30 days from payment
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

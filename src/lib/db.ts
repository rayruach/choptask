import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

const client = postgres(process.env.DATABASE_URL!, {
  ssl: "require",
  max: 3,
  idle_timeout: 20,
  connect_timeout: 30,       // wait up to 30s for Neon cold-start wake
  max_lifetime: 60 * 30,
});

export const db = drizzle(client, { schema });

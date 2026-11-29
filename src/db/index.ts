import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

const connectionString = process.env.DATABASE_URL;

type DbInstance = ReturnType<typeof drizzle<typeof schema>>;

const globalForDb = globalThis as unknown as {
  __pgClient?: ReturnType<typeof postgres>;
  __db?: DbInstance;
};

export function getDb(): DbInstance | null {
  if (!connectionString) return null;
  if (!globalForDb.__pgClient) {
    globalForDb.__pgClient = postgres(connectionString, {
      max: 5,
      prepare: false,
    });
  }
  if (!globalForDb.__db) {
    globalForDb.__db = drizzle(globalForDb.__pgClient, { schema });
  }
  return globalForDb.__db;
}

export { schema };

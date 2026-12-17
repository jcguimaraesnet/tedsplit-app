import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

// One connection pool per server process. In development, hot reloads would
// open a new pool on every edit, so it is kept on globalThis.

function connect() {
  // Connecting happens on the first query, not here: `next build` loads this
  // module without a database. A missing URL shows up as a failed query.
  const url =
    process.env.DATABASE_URL ??
    "postgres://DATABASE_URL-is-not-set@localhost/x";
  // The server is small (max_connections ~20 in Postgres), so the pool is too.
  return postgres(url, { max: 5, onnotice: () => {} });
}

const globalStore = globalThis as unknown as {
  __tedsplitSql?: ReturnType<typeof postgres>;
};

globalStore.__tedsplitSql ??= connect();
export const sqlClient = globalStore.__tedsplitSql;

export const db = drizzle(sqlClient, { schema, casing: "snake_case" });

export type Db = typeof db;
export { schema };

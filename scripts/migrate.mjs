// Applies the SQL migrations in drizzle/ with the drizzle-orm migrator.
// Plain JavaScript on purpose: it runs inside the production image (the
// `migrate` service in compose.yaml), where there is no TypeScript tooling.
import { fileURLToPath } from "node:url";
import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL is not set");
  process.exit(1);
}

const migrationsFolder =
  process.env.MIGRATIONS_DIR ??
  fileURLToPath(new URL("../drizzle", import.meta.url));

const sql = postgres(url, { max: 1, onnotice: () => {} });
try {
  await migrate(drizzle(sql), { migrationsFolder });
  console.log("Migrations applied.");
} finally {
  await sql.end();
}

import { defineConfig } from "drizzle-kit";

// Migrations are SQL files in drizzle/, generated with `pnpm db:generate` and
// versioned in the repo. In production, the `migrate` service applies them.
export default defineConfig({
  dialect: "postgresql",
  schema: "./src/lib/db/schema.ts",
  out: "./drizzle",
  casing: "snake_case",
  dbCredentials: { url: process.env.DATABASE_URL ?? "" },
});

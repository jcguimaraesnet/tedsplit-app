import { sql } from "drizzle-orm";
import { db } from "@/lib/db";

/** For the uptime monitor: the app answers and the database too. */
export async function GET() {
  try {
    await db.execute(sql`select 1`);
    return Response.json({ ok: true });
  } catch {
    return Response.json({ ok: false }, { status: 503 });
  }
}

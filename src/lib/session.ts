import { headers } from "next/headers";
import { cache } from "react";
import { auth } from "@/lib/auth";

/** The signed-in session, read once per request. Null when signed out. */
export const getSession = cache(async () =>
  auth.api.getSession({ headers: await headers() }),
);

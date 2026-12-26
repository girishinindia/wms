import { cookies, headers } from "next/headers";

import { resolveSession } from "@/lib/auth/session";
import { authEnv } from "@/lib/env";
import { handler, ok, toResponse } from "@/lib/api/respond";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * GET /api/v1/auth/status — is the caller signed in? Always 200.
 *
 * The public site's "Sign in" button asks this to decide whether to say
 * "Dashboard" instead. It used to ask `/auth/session`, which answers a
 * signed-out visitor with 401 — correct for the app, which needs that
 * state, but every anonymous page view then showed red failed requests
 * in the browser console. Being signed out is not an error here.
 *
 * No cookie and no bearer means no database work at all, so a stream of
 * anonymous visitors never wakes the database. With one, the session is
 * resolved exactly as everywhere else, so an expired or revoked session
 * reads as signed out.
 */
export async function GET() {
  return handler(async ({ requestId }) => {
    try {
      const env = authEnv();
      const [store, headerList] = await Promise.all([cookies(), headers()]);
      const bearer = headerList.get("authorization")?.replace(/^Bearer\s+/i, "");
      const session = await resolveSession(bearer || store.get(env.AUTH_COOKIE_NAME)?.value);
      return ok({ signedIn: session != null }, requestId);
    } catch (error) {
      return toResponse(error, requestId);
    }
  })();
}

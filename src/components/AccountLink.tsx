"use client";

import { useEffect, useState } from "react";

/**
 * The public site's "Sign in" button — or "Dashboard" once signed in.
 *
 * The public pages are cached and rendered without the visitor's
 * session, so the server cannot know who is reading them. The session
 * cookie is httpOnly, so the browser cannot read it either; it asks
 * `/api/v1/auth/status` instead and swaps the label after the page has
 * loaded. Signed out, nothing changes.
 *
 * `/auth/status` answers 200 either way. `/auth/session` answered a
 * signed-out visitor with 401, which every browser logs as a failed
 * request — red console errors on every public page view.
 */

/**
 * One request per page, however many buttons are on it. The home page
 * has two (header and hero); without this each asked on its own. Only
 * the in-flight request is shared — once it settles the next mount asks
 * again, so signing in or out is never hidden behind a stale answer.
 */
let pending: Promise<boolean> | null = null;

function isSignedIn(): Promise<boolean> {
  pending ??= fetch("/api/v1/auth/status", { credentials: "same-origin", cache: "no-store" })
    .then((r) => (r.ok ? (r.json() as Promise<{ signedIn?: boolean }>) : { signedIn: false }))
    .then((body) => body.signedIn === true)
    .catch(() => false) // offline: keep "Sign in"
    .finally(() => {
      pending = null;
    });
  return pending;
}
export default function AccountLink({
  className,
  signedOutLabel = "Sign in",
}: {
  className: string;
  signedOutLabel?: string;
}) {
  const [signedIn, setSignedIn] = useState(false);

  useEffect(() => {
    let alive = true;
    void isSignedIn().then((yes) => {
      if (alive && yes) setSignedIn(true);
    });
    return () => {
      alive = false;
    };
  }, []);

  return (
    <a href={signedIn ? "/admin" : "/sign-in"} className={className}>
      {signedIn ? "Dashboard" : signedOutLabel}
    </a>
  );
}

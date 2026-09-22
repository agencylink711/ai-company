"use client";

import { useEffect } from "react";

const COOKIE = "acr_org";

/** Keeps the active-org cookie in sync when landing directly on /org/[slug]. */
export function ActiveOrgCookieSync({ slug }: { slug: string }) {
  useEffect(() => {
    const match = document.cookie.match(/(?:^|;\s*)acr_org=([^;]*)/);
    if (match?.[1] !== slug) {
      document.cookie = `${COOKIE}=${slug}; path=/; max-age=31536000; samesite=lax`;
    }
  }, [slug]);
  return null;
}

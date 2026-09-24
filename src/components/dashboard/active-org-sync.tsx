"use client";

import { useEffect } from "react";
import { readActiveOrgCookie, writeActiveOrgCookie } from "@/lib/active-org-cookie";

/** Keeps the active-org cookie in sync when landing directly on /org/[slug]. */
export function ActiveOrgCookieSync({ slug }: { slug: string }) {
  useEffect(() => {
    if (readActiveOrgCookie() !== slug) {
      writeActiveOrgCookie(slug);
    }
  }, [slug]);
  return null;
}

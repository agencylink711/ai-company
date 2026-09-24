const COOKIE = "acr_org";

/** Read the active-org slug from the cookie (SSR-safe: undefined on server). */
export function readActiveOrgCookie(): string | undefined {
  if (typeof document === "undefined") return undefined;
  return document.cookie.match(/(?:^|;\s*)acr_org=([^;]*)/)?.[1];
}

export function subscribeActiveOrgCookie(onChange: () => void): () => void {
  window.addEventListener("acr_org:change", onChange);
  return () => window.removeEventListener("acr_org:change", onChange);
}

/** Write the active-org cookie and notify subscribers (sidebar switcher). */
export function writeActiveOrgCookie(slug: string): void {
  document.cookie = `${COOKIE}=${slug}; path=/; max-age=31536000; samesite=lax`;
  window.dispatchEvent(new Event("acr_org:change"));
}

import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import createIntlMiddleware from "next-intl/middleware";
import { defaultLocale, locales, routing } from "@/i18n/routing";
import { resolveLocale } from "@/lib/locale-detection";

const intlMiddleware = createIntlMiddleware(routing);

// Keep in sync with `localeCookie` in src/i18n/routing.ts.
const LOCALE_COOKIE = "NEXT_LOCALE";
const LOCALE_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;
const localePrefixPattern = new RegExp(`^/(${locales.join("|")})(?:/|$)`);

const isProtectedRoute = createRouteMatcher([
  "/:locale(en|fr|es|de)/(dashboard|companies|agents|runs|integrations|templates|settings|profile|org|checkout)(/.*)?",
]);

const cookieOptions = {
  path: "/",
  maxAge: LOCALE_COOKIE_MAX_AGE,
  sameSite: "lax" as const,
};

export default clerkMiddleware(async (auth, req) => {
  const isApi = req.nextUrl.pathname.startsWith("/api");
  if (!isApi && isProtectedRoute(req)) {
    await auth.protect();
  }
  if (isApi) return;

  // First visit only: no cookie and no locale prefix in the URL. Set the
  // detected locale on the request before intlMiddleware so its redirect
  // (localePrefix: "always") lands on the visitor's language. Mirror the
  // cookie on the response so the choice survives later visits to `/`.
  if (
    !req.cookies.has(LOCALE_COOKIE) &&
    !localePrefixPattern.test(req.nextUrl.pathname)
  ) {
    const detected = resolveLocale(
      req.headers.get("accept-language")?.split(","),
      defaultLocale,
    );
    req.cookies.set(LOCALE_COOKIE, detected);
    const response = intlMiddleware(req);
    response.cookies.set(LOCALE_COOKIE, detected, cookieOptions);
    return response;
  }

  return intlMiddleware(req);
});

export const config = {
  matcher: [
    // Skip Next.js internals and static files
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest|xml|txt)).*)",
    // Always run for API routes
    "/(api|trpc)(.*)",
  ],
};

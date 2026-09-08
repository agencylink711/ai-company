import { cookies } from "next/headers";
import { getTranslations } from "next-intl/server";
import { localeNames, type Locale } from "@/i18n/routing";

/**
 * Translator for "use server" files, where next-intl can't infer the locale
 * from a route segment. Reads the persisted NEXT_LOCALE cookie instead.
 */
export async function actionT(namespace: string) {
  const cookieLocale = (await cookies()).get("NEXT_LOCALE")?.value;
  const locale =
    cookieLocale && cookieLocale in localeNames ? (cookieLocale as Locale) : "en";
  return getTranslations({ locale, namespace });
}

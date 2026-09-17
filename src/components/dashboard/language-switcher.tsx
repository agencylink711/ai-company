"use client";

import { useTransition } from "react";
import { useLocale, useTranslations } from "next-intl";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { locales, localeNames, type Locale } from "@/i18n/routing";
import { usePathname, useRouter } from "@/i18n/navigation";
import { setLocale } from "@/app/[locale]/(dashboard)/actions";

export function LanguageSwitcher() {
  const t = useTranslations("common.languageSwitcher");
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function switchTo(next: string) {
    const newLocale = next as Locale;
    if (newLocale === locale) return;
    document.cookie = `NEXT_LOCALE=${newLocale}; path=/; max-age=${60 * 60 * 24 * 365}`;
    startTransition(() => {
      router.replace(pathname, { locale: newLocale });
      // Persisting the preference requires an authed user row; the cookie
      // above already covers signed-out visitors (e.g. the landing page).
      setLocale(newLocale).catch(() => {});
    });
  }

  return (
    <Select value={locale} onValueChange={switchTo} disabled={pending}>
      <SelectTrigger
        size="sm"
        aria-label={t("label")}
        className="w-[7.5rem]"
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {locales.map((l) => (
          <SelectItem key={l} value={l}>
            {localeNames[l]}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

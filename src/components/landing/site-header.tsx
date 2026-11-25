"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Menu, X } from "lucide-react";
import { Show, SignInButton } from "@clerk/nextjs";
import { Link } from "@/i18n/navigation";
import { LanguageSwitcher } from "@/components/dashboard/language-switcher";
import { ThemeToggle } from "@/components/theme-toggle";

type NavItem = { href: string; label: string };

export function SiteHeader({ items }: { items: NavItem[] }) {
  const t = useTranslations("landing.nav");
  const [open, setOpen] = useState(false);

  return (
    <header className="lp-header">
      <div className="lp-wrap lp-header-inner">
        <a className="lp-logo" href="#" title="RunKilo, AI Company Runner" translate="no">
          <span className="lp-logo-mark" aria-hidden="true">
            <img src="/brand/runkilo-icon-mark.png" alt="" width={18} height={18} />
          </span>
          <span className="lp-logo-word">
            <b>RunKilo</b>
            <span>AI Company Runner</span>
          </span>
        </a>

        <nav className="lp-nav" aria-label={t("mainLabel")}>
          {items.map((item) => (
            <a key={item.href} href={item.href}>
              {item.label}
            </a>
          ))}
        </nav>

        <div className="lp-header-actions">
          <ThemeToggle />
          <LanguageSwitcher />
          <Show when="signed-out">
            <SignInButton mode="modal" forceRedirectUrl="/dashboard">
              <button type="button" className="lp-btn lp-btn-secondary lp-btn-sm">
                {t("signIn")}
              </button>
            </SignInButton>
          </Show>
          <Show when="signed-in">
            <Link href="/dashboard" className="lp-btn lp-btn-secondary lp-btn-sm">
              {t("openDashboard")}
            </Link>
          </Show>
          <button
            type="button"
            className="lp-menu-btn"
            aria-expanded={open}
            aria-controls="lp-mobile-nav"
            aria-label={open ? t("closeMenu") : t("openMenu")}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="size-5" aria-hidden="true" /> : <Menu className="size-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      <nav id="lp-mobile-nav" className={open ? "lp-mobile-nav open" : "lp-mobile-nav"} aria-label={t("mobileLabel")}>
        {items.map((item) => (
          <a key={item.href} href={item.href} onClick={() => setOpen(false)}>
            {item.label}
          </a>
        ))}
        <Show when="signed-out">
          <SignInButton mode="modal" forceRedirectUrl="/dashboard">
            <button type="button" className="block w-full border-0 bg-transparent p-0 text-left" onClick={() => setOpen(false)}>
              <span className="block border-b border-[var(--lp-hairline)] py-[13px] text-[16px] font-medium">
                {t("signIn")}
              </span>
            </button>
          </SignInButton>
        </Show>
        <Show when="signed-in">
          <Link href="/dashboard" onClick={() => setOpen(false)}>
            {t("openDashboard")}
          </Link>
        </Show>
      </nav>
    </header>
  );
}

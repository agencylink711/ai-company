"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Menu, X } from "lucide-react";
import { Show, SignInButton } from "@clerk/nextjs";
import { Link } from "@/i18n/navigation";
import { LanguageSwitcher } from "@/components/dashboard/language-switcher";

type NavItem = { href: string; label: string };

export function SiteHeader({ items }: { items: NavItem[] }) {
  const t = useTranslations("landing.nav");
  const [open, setOpen] = useState(false);

  return (
    <header className="lp-header">
      <div className="lp-wrap lp-header-inner">
        <a className="lp-logo" href="#" title="RunKilo, AI Company Runner">
          <span className="lp-logo-mark" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 21V6l6-3v18" />
              <path d="M10 21V10l7 3v8" />
              <path d="M2 21h20" />
              <path d="M6.5 8.5h.01M6.5 12h.01M6.5 15.5h.01M13.5 15.5h.01M13.5 18h.01" />
            </svg>
          </span>
          <span className="lp-logo-word">
            <b>RunKilo</b>
            <span>AI Company Runner</span>
          </span>
        </a>

        <nav className="lp-nav" aria-label="Main">
          {items.map((item) => (
            <a key={item.href} href={item.href}>
              {item.label}
            </a>
          ))}
        </nav>

        <div className="lp-header-actions">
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

      <nav id="lp-mobile-nav" className={open ? "lp-mobile-nav open" : "lp-mobile-nav"} aria-label="Mobile">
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

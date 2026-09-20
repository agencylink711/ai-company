import { useTranslations } from "next-intl";
import { BuildCta } from "./build-cta";

export function FinalCta() {
  const t = useTranslations("landing");

  return (
    <section className="lp-section" aria-labelledby="cta-h2">
      <div className="lp-wrap">
        <div className="lp-final-card">
          <h2 id="cta-h2">{t("finalCta.title")}</h2>
          <p className="lp-sub">{t("finalCta.subtitle")}</p>
          <BuildCta className="lp-btn lp-btn-primary" />
        </div>
      </div>
    </section>
  );
}

function Logo() {
  return (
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
  );
}

export function SiteFooter() {
  const t = useTranslations("landing.footer");
  const product = [
    { href: "#how-it-works", label: t("productHowItWorks") },
    { href: "#features", label: t("productFeatures") },
    { href: "#templates", label: t("productTemplates") },
    { href: "#pricing", label: t("productPricing") },
    { href: "#faq", label: t("productFaq") },
  ];

  return (
    <footer className="lp-footer">
      <div className="lp-wrap">
        <div className="lp-footer-grid">
          <div>
            <Logo />
            <p className="lp-footer-desc">{t("desc")}</p>
          </div>
          <div className="lp-footer-col">
            <b>{t("product")}</b>
            {product.map((item) => (
              <a key={item.href} href={item.href}>
                {item.label}
              </a>
            ))}
          </div>
          <div className="lp-footer-col">
            <b>{t("resources")}</b>
            <a href="#templates">{t("resourceTemplates")}</a>
            <a href="#faq">{t("resourceFaq")}</a>
          </div>
          <div className="lp-footer-col">
            <b>{t("contact")}</b>
            <a href="mailto:hello@acr.dev">hello@acr.dev</a>
          </div>
        </div>
        <div className="lp-footer-legal">
          <span>{t("rights")}</span>
          <span>{t("beta")}</span>
        </div>
      </div>
    </footer>
  );
}

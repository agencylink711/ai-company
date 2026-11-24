import { useTranslations } from "next-intl";
import { BuildCta } from "./build-cta";
import { HeroPreview } from "./hero-preview";

export function Hero() {
  const t = useTranslations("landing.hero");

  return (
    <section className="lp-hero" aria-labelledby="hero-h1">
      <div className="lp-wrap">
        <div className="lp-hero-copy">
          <span className="lp-badge lp-reveal">
            <span className="lp-dot" aria-hidden="true" />
            {t("badge")}
          </span>
          <h1 id="hero-h1" className="lp-rise-soft">
            {t("title")}
          </h1>
          <p className="lp-sub lp-reveal d2">{t("subtitle")}</p>
          <div className="lp-pain lp-reveal d2">
            <p className="lp-pain-title">{t("painTitle")}</p>
            <ul className="lp-pain-list">
              {([1, 2, 3] as const).map((i) => (
                <li key={i}>
                  <span>{t(`pain${i}`)}</span>
                  <span className="lp-pain-arrow" aria-hidden="true">→</span>
                  <span>{t(`match${i}`)}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="lp-hero-ctas lp-reveal d3">
            <BuildCta />
            <a className="lp-btn lp-btn-secondary" href="#how-it-works">
              {t("ctaSecondary")}
            </a>
          </div>
          <p className="lp-hero-note lp-reveal d3">{t("note")}</p>
        </div>
        <div className="lp-reveal d4">
          <HeroPreview />
        </div>
      </div>
    </section>
  );
}

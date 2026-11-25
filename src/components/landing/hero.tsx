import { useTranslations } from "next-intl";
import { BuildCta } from "./build-cta";
import { HeroPreview } from "./hero-preview";
import { PainFlow } from "./pain-flow";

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
          <div className="lp-reveal d2">
            <PainFlow />
          </div>
          <div className="lp-hero-ctas lp-reveal d3">
            <BuildCta />
            <a className="lp-hero-link" href="#how-it-works">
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

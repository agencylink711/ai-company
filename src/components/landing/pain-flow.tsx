import { useTranslations } from "next-intl";

/**
 * CSS-only "problem becomes work" flow. Three rows, one moving dot each.
 * No JavaScript, no images, no layout-affecting animation: transform/opacity
 * only, with a full reduced-motion fallback. Safe above the fold.
 */
export function PainFlow() {
  const t = useTranslations("landing.hero");

  return (
    <section className="lp-flow" aria-labelledby="flow-title">
      <h2 id="flow-title" className="lp-flow-title">
        {t("flowTitle")}
      </h2>
      <ul className="lp-flow-list">
        {([1, 2, 3] as const).map((i) => (
          <li key={i} className="lp-flow-row">
            <span className="lp-flow-problem">{t(`pain${i}`)}</span>
            <span className="lp-flow-track" aria-hidden="true">
              <span className="lp-flow-dot" />
            </span>
            <span className="lp-flow-role">{t(`match${i}`)}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

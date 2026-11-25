import { useTranslations } from "next-intl";

/**
 * Problem → new employee flow, CSS-only. The problem box lifts and settles,
 * a dot travels, and the employee box answers with a slight pop. Slow and
 * subtle by design: transform/opacity only, reduced-motion safe.
 */
export function PainFlow() {
  const t = useTranslations("landing.hero");

  return (
    <section className="lp-flow lp-flow-improved lp-flow-a3" aria-labelledby="flow-a3-title">
      <div className="lp-flow-head">
        <span className="lp-flow-kicker">
          {t("flowProblemLabel")} → {t("flowSolutionLabel")}
        </span>
        <h2 id="flow-a3-title" className="lp-flow-heading">
          {t("flowTitleA3")}
        </h2>
        <p className="lp-flow-sub">{t("flowSubA3")}</p>
      </div>

      <ul className="lp-flow-list">
        {([1, 2, 3] as const).map((i) => (
          <li key={i} className="lp-flow-row lp-flow-improved-row">
            <span className="lp-flow-side lp-flow-pain">
              <span className="lp-flow-tag">{t("flowProblemLabel")}</span>
              <span className="lp-flow-text">{t(`pain${i}`)}</span>
            </span>
            <span className="lp-flow-track" aria-hidden="true">
              <span className="lp-flow-dot" />
            </span>
            <span className="lp-flow-side lp-flow-fix">
              <span className="lp-flow-tag">{t("flowSolutionLabel")}</span>
              <span className="lp-flow-text">{t(`match${i}`)}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

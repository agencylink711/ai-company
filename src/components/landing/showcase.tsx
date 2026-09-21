import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { SEED_TEMPLATES } from "@/lib/seed-templates";
import { BuildCta } from "./build-cta";

function CheckIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  );
}

export function TemplateShowcase() {
  const t = useTranslations("landing.templates");

  return (
    <section id="templates" className="lp-section" aria-labelledby="tpl-h2">
      <div className="lp-wrap">
        <div className="lp-section-head">
          <h2 id="tpl-h2">{t("title")}</h2>
          <p className="lp-sub">{t("subtitle")}</p>
        </div>
        <div className="lp-tpl-grid">
          {SEED_TEMPLATES.map((template) => {
            const departments = template.definition.departments;
            return (
              <div key={template.slug} className="lp-tpl">
                <div className="lp-tpl-info">
                  <h3>{template.name}</h3>
                  <p>{departments.slice(0, 4).map((d) => d.name).join(", ")}</p>
                </div>
                <span className="lp-tpl-count">{t("departmentsCount", { count: departments.length })}</span>
                <Link href="/templates" className="lp-tpl-use">
                  {t("use")}
                </Link>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function Pricing() {
  const t = useTranslations("landing.pricing");

  return (
    <section id="pricing" className="lp-section lp-hair-top" aria-labelledby="price-h2" style={{ background: "var(--lp-surface)" }}>
      <div className="lp-wrap">
        <div className="lp-section-head">
          <h2 id="price-h2">{t("title")}</h2>
          <p className="lp-sub">{t("subtitle")}</p>
        </div>
        <div className="lp-beta-pill">
          <span>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="9" />
              <path d="M12 8v4M12 16h.01" />
            </svg>
            {t("betaPill")}
          </span>
        </div>
        <div className="lp-price-grid">
          <div className="lp-price-card">
            <h3>{t("starterName")}</h3>
            <p className="lp-price-line">
              <b>{t("starterPrice")}</b>
            </p>
            <p className="lp-beta-price" aria-hidden="true" />
            <ul className="lp-price-feats">
              <li><CheckIcon />{t("starterF1")}</li>
              <li><CheckIcon />{t("starterF2")}</li>
              <li><CheckIcon />{t("starterF3")}</li>
            </ul>
            <BuildCta className="lp-btn lp-btn-quiet" />
          </div>

          <div className="lp-price-card popular">
            <span className="lp-pop-tag">{t("popular")}</span>
            <h3>{t("proName")}</h3>
            <p className="lp-price-line">
              <b>{t("proPrice")}</b>
              <small> {t("perMonth")}</small>
            </p>
            <p className="lp-beta-price">{t("proBetaPrice")}</p>
            <ul className="lp-price-feats">
              <li><CheckIcon />{t("proF1")}</li>
              <li><CheckIcon />{t("proF2")}</li>
              <li><CheckIcon />{t("proF3")}</li>
              <li><CheckIcon />{t("proF4")}</li>
            </ul>
            <BuildCta className="lp-btn lp-btn-primary" />
          </div>

          <div className="lp-price-card">
            <h3>{t("scaleName")}</h3>
            <p className="lp-price-line">
              <b>{t("scalePrice")}</b>
              <small> {t("perMonth")}</small>
            </p>
            <p className="lp-beta-price">{t("scaleBetaPrice")}</p>
            <ul className="lp-price-feats">
              <li><CheckIcon />{t("scaleF1")}</li>
              <li><CheckIcon />{t("scaleF2")}</li>
              <li><CheckIcon />{t("scaleF3")}</li>
              <li><CheckIcon />{t("scaleF4")}</li>
            </ul>
            <BuildCta className="lp-btn lp-btn-quiet" />
          </div>

          <div className="lp-price-card">
            <h3>{t("agencyName")}</h3>
            <p className="lp-price-line">
              <b>{t("agencyPrice")}</b>
            </p>
            <p className="lp-beta-price" aria-hidden="true" />
            <ul className="lp-price-feats">
              <li><CheckIcon />{t("agencyF1")}</li>
              <li><CheckIcon />{t("agencyF2")}</li>
              <li><CheckIcon />{t("agencyF3")}</li>
            </ul>
            <a className="lp-btn lp-btn-quiet" href="mailto:hello@runkilo.com">
              {t("ctaSales")}
            </a>
          </div>
        </div>

        <div className="lp-conc-block">
          <div className="lp-section-head">
            <h2 id="conc-h2">{t("concTitle")}</h2>
            <p className="lp-sub">{t("concSubtitle")}</p>
          </div>
          <div className="lp-conc-grid" role="list">
            {[1, 2, 3].map((i) => (
              <div className="lp-conc-card" role="listitem" key={i}>
                <h3>{t(`pkg${i}Name`)}</h3>
                <p className="lp-conc-price">
                  <b>{t(`pkg${i}Price`)}</b>
                  <small> {t(`pkg${i}Note`)}</small>
                </p>
                <p className="lp-conc-desc">{t(`pkg${i}Desc`)}</p>
                <a className="lp-btn lp-btn-quiet" href="mailto:hello@runkilo.com">
                  {t("ctaSales")}
                </a>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

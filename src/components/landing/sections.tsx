import { useTranslations } from "next-intl";

export function StatsBand() {
  const t = useTranslations("landing.stats");
  const items = [
    { value: t("templates"), label: t("templatesLabel") },
    { value: t("integrations"), label: t("integrationsLabel") },
    { value: t("setup"), label: t("setupLabel") },
  ];

  return (
    <div className="lp-stats-band">
      <div className="lp-wrap">
        <div className="lp-stats-grid">
          {items.map((item) => (
            <div key={item.label} className="lp-stat-cell">
              <b>{item.value}</b>
              <span>{item.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

const STEP_ICONS = [
  <svg key="s1" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M8 9h8M8 13h5" />
    <path d="M21 12a9 9 0 1 1-4.2-7.6" />
    <path d="M21 4l-8.5 8.5L10 10" />
  </svg>,
  <svg key="s2" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="9" y="3" width="6" height="5" rx="1.5" />
    <rect x="3" y="16" width="6" height="5" rx="1.5" />
    <rect x="15" y="16" width="6" height="5" rx="1.5" />
    <path d="M12 8v4M6 16v-2a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v2" />
  </svg>,
  <svg key="s3" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <path d="M19 8v6M22 11h-6" />
  </svg>,
];

export function HowItWorks() {
  const t = useTranslations("landing.howItWorks");
  const steps = [
    { title: t("s1t"), desc: t("s1d") },
    { title: t("s2t"), desc: t("s2d") },
    { title: t("s3t"), desc: t("s3d") },
  ];

  return (
    <section id="how-it-works" className="lp-section" aria-labelledby="hiw-h2">
      <div className="lp-wrap">
        <div className="lp-section-head">
          <h2 id="hiw-h2">{t("title")}</h2>
          <p className="lp-sub">{t("subtitle")}</p>
        </div>
        <div className="lp-steps">
          {steps.map((step, i) => (
            <div key={step.title} className="lp-step">
              {STEP_ICONS[i]}
              <h3>{step.title}</h3>
              <p>{step.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

const FEATURE_ICONS = {
  org: (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="9" y="3" width="6" height="5" rx="1.5" />
      <rect x="3" y="16" width="6" height="5" rx="1.5" />
      <rect x="15" y="16" width="6" height="5" rx="1.5" />
      <path d="M12 8v4M6 16v-2a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v2" />
    </svg>
  ),
  templates: (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="3" width="8" height="8" rx="2" />
      <rect x="13" y="3" width="8" height="8" rx="2" />
      <rect x="3" y="13" width="8" height="8" rx="2" />
      <rect x="13" y="13" width="8" height="8" rx="2" />
    </svg>
  ),
  chat: (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 12a8 8 0 0 1-8 8H4l2.4-2.4A8 8 0 1 1 21 12z" />
      <path d="M9 11h6M9 14h4" />
    </svg>
  ),
  history: (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 12h4l3-7 4 14 3-7h4" />
    </svg>
  ),
  plug: (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9 7H6a4 4 0 0 0 0 8h3" />
      <path d="M15 7h3a4 4 0 0 1 0 8h-3" />
      <path d="M8.5 11h7" />
    </svg>
  ),
  ventures: (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="4" width="8" height="16" rx="2" />
      <rect x="13" y="4" width="8" height="10" rx="2" />
    </svg>
  ),
};

export function Features() {
  const t = useTranslations("landing.features");
  const features = [
    { icon: FEATURE_ICONS.org, cls: "lp-feat-lg", title: t("f1t"), desc: t("f1d") },
    { icon: FEATURE_ICONS.templates, cls: "lp-feat-lg", title: t("f2t"), desc: t("f2d") },
    { icon: FEATURE_ICONS.chat, cls: "lp-feat-sm", title: t("f3t"), desc: t("f3d") },
    { icon: FEATURE_ICONS.history, cls: "lp-feat-sm", title: t("f4t"), desc: t("f4d") },
    { icon: FEATURE_ICONS.plug, cls: "lp-feat-sm", title: t("f5t"), desc: t("f5d") },
    { icon: FEATURE_ICONS.ventures, cls: "lp-feat-sm", title: t("f6t"), desc: t("f6d") },
  ];

  return (
    <section id="features" className="lp-section lp-hair-top" aria-labelledby="feat-h2" style={{ background: "var(--lp-surface)" }}>
      <div className="lp-wrap">
        <div className="lp-section-head">
          <h2 id="feat-h2">
            {t("titlePre")}
            <span className="lp-nowrap">{t("titleCompound")}</span>{" "}
            <span className="lp-nowrap">{t("titleCompound2")}</span>
            {t("titlePost")}
          </h2>
          <p className="lp-sub">{t("subtitle")}</p>
        </div>
        <div className="lp-feat-grid">
          {features.map((feature) => (
            <div key={feature.title} className={`lp-feat ${feature.cls}`}>
              {feature.icon}
              <h3>{feature.title}</h3>
              <p>{feature.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

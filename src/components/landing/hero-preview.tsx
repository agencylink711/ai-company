import { useTranslations } from "next-intl";

const AGENTS = [
  { initials: "MC", name: "Maya Chen", role: "ceo", dept: "executive", status: "active" },
  { initials: "DO", name: "Daniel Ortega", role: "marketer", dept: "marketing", status: "running" },
  { initials: "SL", name: "Sofia Lindqvist", role: "analyst", dept: "analytics", status: "waiting" },
  { initials: "LT", name: "Leo Tanaka", role: "rep", dept: "sales", status: "waiting" },
] as const;

const NAV = [
  { key: "navDashboard", icon: "dashboard" },
  { key: "navAgents", icon: "agents" },
  { key: "navRuns", icon: "runs" },
  { key: "navIntegrations", icon: "integrations" },
] as const;

function NavIcon({ kind }: { kind: (typeof NAV)[number]["icon"] }) {
  const common = {
    width: 16,
    height: 16,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.7,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };
  switch (kind) {
    case "dashboard":
      return (
        <svg {...common}>
          <rect x="4" y="4" width="16" height="16" rx="2" />
          <path d="M4 10h16" />
        </svg>
      );
    case "agents":
      return (
        <svg {...common}>
          <circle cx="9" cy="8" r="3.2" />
          <path d="M3.5 19c.7-3 2.9-4.5 5.5-4.5s4.8 1.5 5.5 4.5" />
          <circle cx="16.5" cy="9.5" r="2.4" />
          <path d="M16.5 14.5c2.1 0 3.6 1.2 4.2 3.4" />
        </svg>
      );
    case "runs":
      return (
        <svg {...common}>
          <path d="M3 12h4l3-7 4 14 3-7h4" />
        </svg>
      );
    case "integrations":
      return (
        <svg {...common}>
          <path d="M9 7H6a4 4 0 0 0 0 8h3" />
          <path d="M15 7h3a4 4 0 0 1 0 8h-3" />
          <path d="M8.5 11h7" />
        </svg>
      );
  }
}

export function HeroPreview() {
  const t = useTranslations("landing.preview");

  return (
    <div className="lp-preview-shell" role="img" aria-label={t("ariaLabel")}>
      <div className="lp-preview-body" aria-hidden="true">
        <aside className="lp-pv-side">
          <div className="lp-pv-workspace">
            <span className="lp-ws-avatar">A</span>
            <b>{t("orgName")}</b>
          </div>
          {NAV.map((item) => (
            <span key={item.key} className="lp-pv-nav-item">
              <NavIcon kind={item.icon} />
              {t(item.key)}
            </span>
          ))}
          <span className="lp-pv-nav-item active">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 3l7 3v5c0 4.5-3 8.1-7 10-4-1.9-7-5.5-7-10V6z" />
              <path d="M9.5 12l2 2 3.5-4" />
            </svg>
            {t("navApprovals")}
            <span className="lp-pv-nav-count">2</span>
          </span>
        </aside>

        <div className="lp-pv-main">
          <div className="lp-pv-main-head">
            <div>
              <h3>{t("headline")}</h3>
              <p>{t("subline")}</p>
            </div>
            <span className="lp-btn lp-btn-secondary lp-btn-sm" style={{ pointerEvents: "none" }}>
              {t("chatCta")}
            </span>
          </div>

          <div className="lp-pv-stats">
            <div className="lp-pv-stat">
              <b>12</b>
              <span>{t("statAgents")}</span>
            </div>
            <div className="lp-pv-stat">
              <b>34</b>
              <span>{t("statRuns")}</span>
            </div>
            <div className="lp-pv-stat">
              <b>2</b>
              <span>{t("statApprovals")}</span>
            </div>
          </div>

          <div className="lp-pv-rows">
            {AGENTS.map((agent) => (
              <div key={agent.initials} className="lp-pv-row">
                <span className="lp-pv-avatar">{agent.initials}</span>
                <span className="lp-pv-person">
                  <b>{agent.name}</b>
                  <span>
                    {t(agent.role)} &middot; {t(agent.dept)}
                  </span>
                </span>
                <span className={`lp-pv-status st-${agent.status}`}>
                  <span className="lp-sdot" />
                  <span>
                    {agent.status === "active"
                      ? t("statusActive")
                      : agent.status === "running"
                        ? t("statusRunning")
                        : t("statusWaiting")}
                  </span>
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

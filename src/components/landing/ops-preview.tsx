import Image from "next/image";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

export type OpsVariant = "activity" | "approval" | "build";

const OPTION_INDEX: Record<OpsVariant, string> = {
  activity: "01",
  approval: "02",
  build: "03",
};

type Route = { d: string; dur: number };
type Node = { x: number; y: number; n: string };

/** Coordinates are in the 1600 x 877 crop of the supplied screenshot. */
const ROUTES: Record<OpsVariant, Route[]> = {
  activity: [
    { d: "M 150 195 C 150 300, 230 430, 305 455", dur: 3.4 },
    { d: "M 680 105 L 1150 110", dur: 2.8 },
    { d: "M 800 418 L 1300 418", dur: 3.1 },
    { d: "M 940 625 L 1250 625", dur: 3.6 },
  ],
  approval: [
    { d: "M 150 195 C 150 300, 230 430, 305 455", dur: 3.1 },
    { d: "M 680 105 L 1150 110", dur: 2.6 },
    { d: "M 800 418 L 1300 418", dur: 2.9 },
    { d: "M 800 520 L 1430 520", dur: 3.3 },
    { d: "M 940 625 L 1250 625", dur: 3.5 },
  ],
  build: [
    { d: "M 150 195 C 150 300, 230 430, 305 455", dur: 3.0 },
    { d: "M 680 105 L 1150 110", dur: 2.5 },
    { d: "M 305 455 C 500 455, 620 420, 800 418", dur: 3.2 },
    { d: "M 800 418 L 1300 418", dur: 2.9 },
    { d: "M 1100 725 L 680 725", dur: 3.4 },
  ],
};

const NODES: Record<OpsVariant, Node[]> = {
  activity: [
    { x: 150, y: 195, n: "01" },
    { x: 305, y: 455, n: "02" },
    { x: 680, y: 105, n: "03" },
    { x: 1150, y: 110, n: "04" },
  ],
  approval: [
    { x: 150, y: 195, n: "01" },
    { x: 305, y: 455, n: "02" },
    { x: 800, y: 418, n: "03" },
    { x: 1430, y: 520, n: "04" },
  ],
  build: [
    { x: 150, y: 195, n: "01" },
    { x: 305, y: 455, n: "02" },
    { x: 800, y: 418, n: "03" },
    { x: 1100, y: 725, n: "04" },
  ],
};

/**
 * Three refinements of the same hero-style route treatment: numbered nodes,
 * travelling arrows between sections, and slight box movement.
 */
export function OpsPreview({
  variant,
  showIndex = false,
}: {
  variant: OpsVariant;
  showIndex?: boolean;
}) {
  const t = useTranslations("landing.opsPreview");
  const preview = useTranslations("landing.preview");
  const routes = ROUTES[variant];
  const nodes = NODES[variant];
  const markerId = `ops-arrow-${variant}`;

  return (
    <section className={`lp-ops lp-ops-${variant}`} aria-labelledby={`ops-${variant}-title`}>
      <div className="lp-wrap">
        <div className="lp-flow-head">
          <span className="lp-flow-kicker">{t("slogan")}</span>
          <h2 id={`ops-${variant}-title`} className="lp-flow-heading">
            {t("title")}
          </h2>
          <p className="lp-flow-sub">{t("subtitle")}</p>
        </div>

        <div className="lp-ops-shot">
          <div className="lp-ops-frame">
            <Image
              src="/landing/ops-dash.webp"
              alt={preview("ariaLabel")}
              width={1600}
              height={877}
              loading="lazy"
              decoding="async"
            />
            {showIndex && <span className="lp-ops-option">{OPTION_INDEX[variant]}</span>}
            <span className="lp-ops-box box-1" aria-hidden="true" />
            <span className="lp-ops-box box-2" aria-hidden="true" />
            <span className="lp-ops-box box-3" aria-hidden="true" />
            <svg className="lp-ops-svg" viewBox="0 0 1600 877" preserveAspectRatio="none" aria-hidden="true">
              <defs>
                <marker id={markerId} markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
                  <path d="M0,0 L8,4 L0,8 z" fill="var(--lp-accent)" />
                </marker>
              </defs>
              {routes.map((route, i) => {
                const pathId = `ops-route-${variant}-${i}`;
                return (
                  <g key={pathId}>
                    <path
                      id={pathId}
                      className="lp-ops-line"
                      d={route.d}
                      markerEnd={`url(#${markerId})`}
                      style={{ animationDelay: `${i * 0.3}s` }}
                    />
                    <path className="lp-ops-travel" d="M -5 -3.5 L 7 0 L -5 3.5 z" fill="var(--lp-accent)">
                      <animateMotion dur={`${route.dur}s`} repeatCount="indefinite" begin={`${i * 0.4}s`}>
                        <mpath href={`#${pathId}`} />
                      </animateMotion>
                    </path>
                  </g>
                );
              })}
              {nodes.map((node) => (
                <g key={`${variant}-${node.n}`} className="lp-ops-node">
                  <circle cx={node.x} cy={node.y} r="14" />
                  <text x={node.x} y={node.y + 3.5} textAnchor="middle">
                    {node.n}
                  </text>
                </g>
              ))}
            </svg>
          </div>
        </div>

        <div className="lp-ops-cta">
          <Link href="/checkout?plan=pro" className="lp-btn lp-btn-primary">
            {t("cta")}
          </Link>
          <span className="lp-ops-cta-note">{t("ctaNote")}</span>
        </div>
      </div>
    </section>
  );
}

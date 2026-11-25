import { Link } from "@/i18n/navigation";
import {
  isDraft,
  LEGAL_LOCALES,
  legalUi,
  LEGAL_TOKENS,
  tokensIn,
  type LegalDocument,
} from "@/lib/legal-content";

const knownTokens = new Set<string>(Object.values(LEGAL_TOKENS));
const tokenPattern = /(\{\{[A-Z_]+\}\})/g;

function Paragraph({ text }: { text: string }) {
  return (
    <p className="text-sm leading-relaxed text-neutral-700">
      {text.split(tokenPattern).map((part, index) =>
        knownTokens.has(part) ? (
          <strong key={index} className="rounded bg-amber-100 px-1 text-amber-900">
            {part}
          </strong>
        ) : (
          part
        ),
      )}
    </p>
  );
}

/** Shared layout for the three statutory pages, localised in four languages. */
export function LegalPage({
  document,
  locale,
  path,
}: {
  document: LegalDocument;
  locale: string;
  path: string;
}) {
  const ui = legalUi(locale);
  const draft = isDraft(document);
  const missing = new Set(tokensIn(document)).size;
  const legalLinks = [
    { path: "/impressum", label: ui.impressum },
    { path: "/datenschutz", label: ui.privacy },
    { path: "/widerruf", label: ui.withdrawal },
  ];

  return (
    <main className="landing min-h-screen">
      <div className="lp-wrap mx-auto max-w-3xl px-6 py-16">
        <nav aria-label={ui.status} className="mb-8 flex flex-wrap gap-x-5 gap-y-2 text-sm">
          <Link href="/" className="text-primary underline underline-offset-4">
            {ui.home}
          </Link>
          {legalLinks.map((item) => (
            <Link
              key={item.path}
              href={item.path}
              aria-current={path === item.path ? "page" : undefined}
              className={
                path === item.path
                  ? "font-semibold text-neutral-900"
                  : "text-neutral-600 underline underline-offset-4"
              }
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <h1
          className="text-4xl font-semibold tracking-tight"
          style={{ fontFamily: "var(--font-fraunces), Georgia, serif" }}
        >
          {document.title}
        </h1>

        <div className="mt-6 flex flex-wrap gap-x-3 gap-y-2 text-xs text-neutral-500">
          <span>{ui.language}:</span>
          {LEGAL_LOCALES.map((target) => (
            <Link
              key={target}
              href={path}
              locale={target}
              aria-current={target === locale ? "true" : undefined}
              className={target === locale ? "font-semibold text-neutral-900" : "underline underline-offset-4"}
            >
              {ui.languages[target]}
            </Link>
          ))}
        </div>

        {draft && (
          <div className="mt-6 rounded-md border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
            <strong>{ui.status}.</strong> {ui.notice} ({missing} {ui.placeholders})
          </div>
        )}

        <p className="mt-4 text-sm leading-relaxed text-neutral-600">{document.intro}</p>

        <div className="mt-10 space-y-9">
          {document.sections.map((section) => (
            <section key={section.heading}>
              <h2 className="text-lg font-semibold">{section.heading}</h2>
              <div className="mt-2 space-y-2">
                {section.paragraphs.map((paragraph) => (
                  <Paragraph key={paragraph} text={paragraph} />
                ))}
              </div>
            </section>
          ))}
        </div>

        <footer className="mt-12 border-t border-neutral-200 pt-6 text-xs text-neutral-500">
          <p>{ui.notice}</p>
          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2">
            <Link href="/" className="underline underline-offset-4">
              {ui.home}
            </Link>
            {legalLinks.map((item) => (
              <Link key={item.path} href={item.path} className="underline underline-offset-4">
                {item.label}
              </Link>
            ))}
          </div>
        </footer>
      </div>
    </main>
  );
}

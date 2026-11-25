import {
  FOUNDING_NOTICE,
  isDraft,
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

/** Shared, deliberately plain layout for the three statutory pages. */
export function LegalPage({ document }: { document: LegalDocument }) {
  const draft = isDraft(document);
  const missing = new Set(tokensIn(document)).size;

  return (
    <main className="landing min-h-screen">
      <div className="lp-wrap mx-auto max-w-3xl px-6 py-16">
        <h1
          className="text-4xl font-semibold tracking-tight"
          style={{ fontFamily: "var(--font-fraunces), Georgia, serif" }}
        >
          {document.title}
        </h1>
        {draft && (
          <div className="mt-6 rounded-md border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
            <strong>Gründung und Testbetrieb.</strong> {FOUNDING_NOTICE} Es sind noch {missing}{" "}
            Platzhalter offen.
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
        <p className="mt-12 border-t border-neutral-200 pt-6 text-xs text-neutral-500">
          RunKilo in Gründung und im Testbetrieb. Rechtliche Prüfung und vollständige Anbieterangaben folgen nach der Registrierung.
        </p>
      </div>
    </main>
  );
}

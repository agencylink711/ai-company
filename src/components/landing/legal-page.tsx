import type { LegalDocument } from "@/lib/legal-content";

/** Shared, deliberately plain layout for the three statutory pages. */
export function LegalPage({ document }: { document: LegalDocument }) {
  return (
    <main className="landing min-h-screen">
      <div className="lp-wrap mx-auto max-w-3xl px-6 py-16">
        <h1
          className="text-4xl font-semibold tracking-tight"
          style={{ fontFamily: "var(--font-fraunces), Georgia, serif" }}
        >
          {document.title}
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-neutral-600">{document.intro}</p>
        <div className="mt-10 space-y-9">
          {document.sections.map((section) => (
            <section key={section.heading}>
              <h2 className="text-lg font-semibold">{section.heading}</h2>
              <div className="mt-2 space-y-2">
                {section.paragraphs.map((paragraph) => (
                  <p key={paragraph} className="text-sm leading-relaxed text-neutral-700">
                    {paragraph}
                  </p>
                ))}
              </div>
            </section>
          ))}
        </div>
        <p className="mt-12 border-t border-neutral-200 pt-6 text-xs text-neutral-500">
          Entwurf mit Platzhaltern. Nicht veröffentlichen, solange [FILL: …] sichtbar ist.
        </p>
      </div>
    </main>
  );
}

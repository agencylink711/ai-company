/**
 * Draft legal copy for RunKilo. Text in `{{TOKENS}}` is an owner-supplied fact
 * or decision. No token may reach production unresolved: German commercial
 * sites need complete § 5 DDG data and a reviewed privacy notice.
 *
 * This is a drafting aid, not legal advice. The owner must have the final
 * texts reviewed before publication. See company/legal/facts-to-collect.md.
 */

export type LegalSection = {
  heading: string;
  paragraphs: string[];
};

export type LegalDocument = {
  title: string;
  intro: string;
  sections: LegalSection[];
};

/** Named placeholders. Single source of truth for the owner checklist. */
export const LEGAL_TOKENS = {
  legalName: "{{LEGAL_NAME}}",
  street: "{{STREET_ADDRESS}}",
  postalCity: "{{POSTAL_CITY}}",
  phone: "{{PHONE}}",
  registerCourt: "{{REGISTER_COURT}}",
  registerNumber: "{{REGISTER_NUMBER}}",
  vatStatus: "{{VAT_STATUS}}",
  responsiblePerson: "{{RESPONSIBLE_PERSON}}",
  dpo: "{{DPO_CONTACT}}",
  supervisoryAuthority: "{{SUPERVISORY_AUTHORITY}}",
  retention: "{{RETENTION_PERIODS}}",
  analyticsCookies: "{{ANALYTICS_COOKIES}}",
  processorStatus: "{{PROCESSOR_STATUS}}",
  disputeResolution: "{{DISPUTE_RESOLUTION}}",
  withdrawalAddress: "{{WITHDRAWAL_ADDRESS}}",
  withdrawalForm: "{{WITHDRAWAL_FORM}}",
  performanceConsent: "{{PERFORMANCE_CONSENT}}",
  refundTerms: "{{REFUND_TERMS}}",
} as const;

export type LegalToken = (typeof LEGAL_TOKENS)[keyof typeof LEGAL_TOKENS];

const T = LEGAL_TOKENS;
const EMAIL = "hello@runkilo.com";

/**
 * Public disclosure required by the founder while the company is unregistered.
 * It is a status statement, not a claim that legal duties do not apply.
 */
export const FOUNDING_NOTICE =
  "RunKilo befindet sich in Gründung und im Testbetrieb. Firmenangaben und Registerdaten werden nach der Registrierung ergänzt. Die mit geschweiften Klammern markierten Felder sind Platzhalter und noch keine Angaben zur Anbieterin.";

export const IMPRESSUM: LegalDocument = {
  title: "Impressum",
  intro:
    "Angaben gemäß § 5 Digitale-Dienste-Gesetz (DDG). RunKilo befindet sich in Gründung und im Testbetrieb. In geschweiften Klammern markierte Felder sind Platzhalter und werden nach der Registrierung ersetzt.",
  sections: [
    {
      heading: "Anbieter",
      paragraphs: [T.legalName, T.street, `${T.postalCity}, Deutschland`],
    },
    {
      heading: "Kontakt",
      paragraphs: [`E-Mail: ${EMAIL}`, `Telefon: ${T.phone}`],
    },
    {
      heading: "Vertretungsberechtigte Person",
      paragraphs: [`Vertreten durch: ${T.responsiblePerson}`],
    },
    {
      heading: "Register",
      paragraphs: [
        `Registergericht: ${T.registerCourt}`,
        `Registernummer: ${T.registerNumber}`,
        "Ist keine Eintragung vorhanden, ist das ausdrücklich anzugeben.",
      ],
    },
    {
      heading: "Umsatzsteuer",
      paragraphs: [
        `USt-IdNr. gemäß § 27a UStG: ${T.vatStatus}`,
        "Bei Kleinunternehmern ist stattdessen der Hinweis auf § 19 UStG aufzunehmen.",
      ],
    },
    {
      heading: "Verantwortlich für den Inhalt nach § 18 Abs. 2 MStV",
      paragraphs: [`${T.responsiblePerson}, ${T.postalCity}, ${EMAIL}`],
    },
    {
      heading: "Haftung für Inhalte und Links",
      paragraphs: [
        "Als Diensteanbieter sind wir für eigene Inhalte auf diesen Seiten nach den allgemeinen Gesetzen verantwortlich. Wir sind jedoch nicht verpflichtet, übermittelte oder gespeicherte fremde Informationen zu überwachen.",
        "Für Links auf fremde Seiten sind wir nur verantwortlich, wenn wir von der Rechtswidrigkeit Kenntnis haben und die Links nicht entfernen.",
      ],
    },
    {
      heading: "Urheberrecht",
      paragraphs: [
        "Texte, Gestaltung und Grafiken dieser Seiten sind urheberrechtlich geschützt. Eine Verwendung außerhalb der Schranken des Urheberrechts bedarf unserer Zustimmung.",
      ],
    },
    {
      heading: "Streitbeilegung",
      paragraphs: [T.disputeResolution],
    },
  ],
};

export const DATENSCHUTZ: LegalDocument = {
  title: "Datenschutzerklärung",
  intro:
    "Hinweise nach Art. 13 und 14 DSGVO. RunKilo befindet sich in Gründung und im Testbetrieb. Die in geschweiften Klammern markierten Stellen sind Platzhalter und werden nach der Registrierung geprüft und ergänzt.",
  sections: [
    {
      heading: "Verantwortlicher",
      paragraphs: [
        `${T.legalName}, ${T.street}, ${T.postalCity}, Deutschland`,
        `E-Mail: ${EMAIL}`,
        `Telefon: ${T.phone}`,
      ],
    },
    {
      heading: "Datenschutzbeauftragter",
      paragraphs: [`${T.dpo} (ist kein Beauftragter bestellt, ist das ausdrücklich zu sagen)`],
    },
    {
      heading: "Welche Daten wir verarbeiten",
      paragraphs: [
        "Registrierung und Zahlung: E-Mail-Adresse, Name, Telefonnummer nur mit Einwilligung, optionaler Firmenname, Zahlungs- und Rechnungsdaten.",
        "Nutzung: Chat-Nachrichten, Aufgabenläufe, Freigabeentscheidungen und Nutzungskontingente.",
        "Betrieb: IP-Adresse, Zeitstempel, Geräte- und Browserdaten sowie Sicherheitsprotokolle.",
      ],
    },
    {
      heading: "Zwecke und Rechtsgrundlagen",
      paragraphs: [
        "Vertragserfüllung und Zahlungsabwicklung: Art. 6 Abs. 1 lit. b DSGVO.",
        "Betriebssicherheit und Auswertung des Nutzungsverhaltens: Art. 6 Abs. 1 lit. f DSGVO.",
        "Freiwillige Angaben und optionale Cookies: Art. 6 Abs. 1 lit. a DSGVO, widerruflich jederzeit.",
        "Gesetzliche Aufbewahrungspflichten: Art. 6 Abs. 1 lit. c DSGVO.",
      ],
    },
    {
      heading: "Empfänger und Auftragsverarbeiter",
      paragraphs: [
        "Authentifizierung: Clerk. Zahlungen: Stripe. Hosting: Vercel. Datenbank: Prisma Postgres, Region Frankfurt. Transaktions-E-Mail: Resend.",
        T.processorStatus,
        "Eine Weitergabe an Dritte erfolgt nur, wenn sie gesetzlich erlaubt ist oder Sie eingewilligt haben.",
      ],
    },
    {
      heading: "Cookies und Session-Speicher",
      paragraphs: [
        "Notwendige Cookies und Session-Speicher halten den Betrieb und Ihre Anmeldung aufrecht.",
        T.analyticsCookies,
      ],
    },
    {
      heading: "Speicherdauer",
      paragraphs: [T.retention],
    },
    {
      heading: "Ihre Rechte",
      paragraphs: [
        "Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung, Datenübertragbarkeit und Widerspruch. Bitte schreiben Sie an " +
          EMAIL +
          ".",
        "Erteilte Einwilligungen können Sie jederzeit mit Wirkung für die Zukunft widerrufen.",
        `Beschwerderecht bei einer Aufsichtsbehörde: ${T.supervisoryAuthority}`,
      ],
    },
    {
      heading: "Änderungen dieser Erklärung",
      paragraphs: [
        "Wir passen diese Erklärung an, wenn sich unsere Verarbeitung oder die Rechtslage ändert. Die jeweils aktuelle Fassung steht unter dieser Adresse.",
      ],
    },
  ],
};

export const WIDERRUF: LegalDocument = {
  title: "Widerrufsbelehrung",
  intro:
    "RunKilo befindet sich in Gründung und im Testbetrieb. Die in geschweiften Klammern markierten Stellen sind Platzhalter; sie werden nach der Registrierung von Inhaber und Rechtsberatung bestätigt.",
  sections: [
    {
      heading: "Widerrufsrecht",
      paragraphs: [
        "Sie haben das Recht, binnen vierzehn Tagen ohne Angabe von Gründen diesen Vertrag zu widerrufen.",
        "Die Widerrufsfrist beträgt vierzehn Tage ab dem Tag des Vertragsabschlusses.",
      ],
    },
    {
      heading: "Ausübung des Widerrufs",
      paragraphs: [
        `Um Ihr Widerrufsrecht auszuüben, informieren Sie uns bitte an: ${T.withdrawalAddress}`,
        `Sie können dafür das Muster-Widerrufsformular verwenden: ${T.withdrawalForm}`,
      ],
    },
    {
      heading: "Digitale Dienstleistungen",
      paragraphs: [
        "RunKilo stellt digitale Arbeitsplätze und geplante Agentenläufe unmittelbar nach Zahlung bereit.",
        T.performanceConsent,
      ],
    },
    {
      heading: "Folgen des Widerrufs",
      paragraphs: [T.refundTerms],
    },
    {
      heading: "Muster-Widerrufsformular",
      paragraphs: [
        "Wenn Sie den Vertrag widerrufen wollen, füllen Sie bitte dieses Formular aus und senden Sie es zurück.",
        `An: ${T.withdrawalAddress}`,
        "Hiermit widerrufe(n) ich/wir den von mir/uns abgeschlossenen Vertrag über die Erbringung der folgenden Dienstleistung.",
        "Bestellt am / erhalten am, Name des Verbrauchers, Anschrift des Verbrauchers, Unterschrift (bei schriftlicher Übermittlung), Datum.",
      ],
    },
  ],
};

export const LEGAL_DOCUMENTS = [IMPRESSUM, DATENSCHUTZ, WIDERRUF] as const;

const TOKEN_PATTERN = /\{\{[A-Z_]+\}\}/g;

/** Returns every token used in a document, including duplicates. */
export function tokensIn(document: LegalDocument): string[] {
  const text = [
    document.intro,
    ...document.sections.flatMap((section) => [section.heading, ...section.paragraphs]),
  ].join("\n");
  return text.match(TOKEN_PATTERN) ?? [];
}

/** True while any owner fact is still missing from the document. */
export function isDraft(document: LegalDocument): boolean {
  return tokensIn(document).length > 0;
}

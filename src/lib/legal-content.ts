/**
 * Draft legal copy for RunKilo. Every `[FILL: …]` marker is an owner-supplied
 * fact that must be replaced before these pages go live. Do not publish while
 * any marker remains — a German commercial site needs complete § 5 DDG data.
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

export const IMPRESSUM: LegalDocument = {
  title: "Impressum",
  intro:
    "Angaben gemäß § 5 Digitale-Dienste-Gesetz (DDG). Diese Seite ist ein Entwurf: Solange ein [FILL: …]-Hinweis sichtbar ist, ist das Impressum unvollständig.",
  sections: [
    {
      heading: "Anbieter",
      paragraphs: [
        "[FILL: Vollständiger gesetzlicher Name]",
        "[FILL: Straße und Hausnummer]",
        "[FILL: Postleitzahl und Ort], Deutschland",
      ],
    },
    {
      heading: "Kontakt",
      paragraphs: [
        "E-Mail: hello@runkilo.com",
        "Telefon: [FILL: Telefonnummer für Rückfragen]",
      ],
    },
    {
      heading: "Vertretung und Register",
      paragraphs: [
        "Vertretungsberechtigt: [FILL: Inhaber oder Geschäftsführer]",
        "Registergericht und Registernummer: [FILL: Amtsgericht und Nummer, oder „nicht eingetragen“]",
      ],
    },
    {
      heading: "Umsatzsteuer",
      paragraphs: [
        "USt-IdNr. gemäß § 27a UStG: [FILL: Umsatzsteuer-Identifikationsnummer oder „entfällt nach § 19 UStG (Kleinunternehmerregelung)“]",
      ],
    },
    {
      heading: "Inhaltliche Verantwortung",
      paragraphs: [
        "Verantwortlich nach § 18 Abs. 2 MStV: [FILL: Name und Anschrift]",
      ],
    },
  ],
};

export const DATENSCHUTZ: LegalDocument = {
  title: "Datenschutzerklärung",
  intro:
    "Entwurf. Vor Veröffentlichung müssen die mit [FILL: …] markierten Angaben durch den Inhaber geprüft und ergänzt werden.",
  sections: [
    {
      heading: "Verantwortlicher",
      paragraphs: [
        "[FILL: Gesetzlicher Name und Anschrift]",
        "E-Mail: hello@runkilo.com",
      ],
    },
    {
      heading: "Welche Daten wir verarbeiten",
      paragraphs: [
        "Bei Registrierung und Zahlung: E-Mail-Adresse, Name, Telefonnummer (freiwillig mit Einwilligung), [FILL: ggf. Firmenname] sowie Zahlungs- und Rechnungsdaten.",
        "Bei Nutzung: Chat-Nachrichten, Aufgabenläufe, Freigaben und Nutzungskontingente.",
        "Server- und Sicherheitsdaten: IP-Adresse, Zeitstempel und Gerätedaten.",
      ],
    },
    {
      heading: "Dienstleister",
      paragraphs: [
        "Authentifizierung: Clerk. Zahlungen: Stripe. Hosting: Vercel. Datenbank: Prisma Postgres (Frankfurt). E-Mail: Resend.",
        "[FILL: Auftragsverarbeitungsverträge und Datenstandorte bestätigen]",
      ],
    },
    {
      heading: "Ihre Rechte",
      paragraphs: [
        "Auskunft, Berichtigung, Löschung, Einschränkung, Datenübertragbarkeit und Widerspruch. Bitte schreiben Sie an hello@runkilo.com.",
        "Beschwerderecht bei einer Aufsichtsbehörde: [FILL: zuständige Landesbehörde]",
      ],
    },
    {
      heading: "Speicherdauer und Cookies",
      paragraphs: [
        "[FILL: konkrete Aufbewahrungsfristen je Datenkategorie]",
        "Notwendige Cookies und Session-Speicher dienen dem Betrieb; optionale Analyse-Cookies werden [FILL: nach Einwilligung / gar nicht] gesetzt.",
      ],
    },
  ],
};

export const WIDERRUF: LegalDocument = {
  title: "Widerrufsbelehrung",
  intro:
    "Entwurf. Die folgenden Angaben sind nur wirksam, wenn der Inhaber die mit [FILL: …] markierten Punkte bestätigt hat.",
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
        "Um Ihr Widerrufsrecht auszuüben, informieren Sie uns bitte an: [FILL: Name, Anschrift, E-Mail]",
        "Sie können dafür das Muster-Widerrufsformular verwenden, das Sie [FILL: Link oder Anhang] finden.",
      ],
    },
    {
      heading: "Digitale Dienstleistungen",
      paragraphs: [
        "RunKilo stellt digitale Arbeitsplätze und Agentenläufe unmittelbar nach Zahlung bereit.",
        "[FILL: Ausdrückliche Zustimmung zur sofortigen Leistungserbringung und Verlust des Widerrufsrechts nach § 356 Abs. 5 BGB bestätigen oder Widerrufsprozess anpassen]",
      ],
    },
    {
      heading: "Folgen des Widerrufs",
      paragraphs: [
        "[FILL: Erstattungsmodalitäten und Ausschluss wegen bereits erbrachter Leistungen]",
      ],
    },
  ],
};

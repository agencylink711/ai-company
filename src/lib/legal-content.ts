/**
 * Legal page copy in four languages. Text in `{{TOKENS}}` is an owner-supplied
 * fact or decision. No token may be treated as real company data.
 *
 * This is a drafting aid, not legal advice. The owner must have the final
 * texts reviewed. See company/legal/facts-to-collect.md.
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

export type LegalKey = "impressum" | "datenschutz" | "widerruf";

export type LegalUi = {
  home: string;
  impressum: string;
  privacy: string;
  withdrawal: string;
  notice: string;
  status: string;
  language: string;
  placeholders: string;
  languages: Record<string, string>;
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

const T = LEGAL_TOKENS;
const EMAIL = "hello@runkilo.com";
const LOCALES = ["de", "en", "fr", "es"] as const;
type Locale = (typeof LOCALES)[number];

export const LEGAL_UI: Record<Locale, LegalUi> = {
  de: {
    home: "Zur Startseite",
    impressum: "Impressum",
    privacy: "Datenschutz",
    withdrawal: "Widerruf",
    notice:
      "RunKilo befindet sich in Gründung und im Testbetrieb. Firmenangaben und Registerdaten werden nach der Registrierung ergänzt. Die in geschweiften Klammern markierten Felder sind Platzhalter und noch keine Angaben zur Anbieterin.",
    status: "Gründung und Testbetrieb",
    language: "Sprache",
    placeholders: "Platzhalter offen",
    languages: { de: "Deutsch", en: "English", fr: "Français", es: "Español" },
  },
  en: {
    home: "Back to home",
    impressum: "Legal notice",
    privacy: "Privacy policy",
    withdrawal: "Withdrawal",
    notice:
      "RunKilo is in its founding and testing phase. Company and registration details will be added after registration. Fields in curly brackets are placeholders and are not statements about the provider.",
    status: "Founding and testing",
    language: "Language",
    placeholders: "placeholders open",
    languages: { de: "Deutsch", en: "English", fr: "Français", es: "Español" },
  },
  fr: {
    home: "Retour à l'accueil",
    impressum: "Mentions légales",
    privacy: "Politique de confidentialité",
    withdrawal: "Droit de rétractation",
    notice:
      "RunKilo est en phase de création et de test. Les informations sur l'entreprise et son immatriculation seront ajoutées après l'enregistrement. Les champs entre accolades sont des espaces réservés et ne constituent pas des informations sur le fournisseur.",
    status: "Création et test",
    language: "Langue",
    placeholders: "espaces réservés ouverts",
    languages: { de: "Deutsch", en: "English", fr: "Français", es: "Español" },
  },
  es: {
    home: "Volver al inicio",
    impressum: "Aviso legal",
    privacy: "Política de privacidad",
    withdrawal: "Derecho de desistimiento",
    notice:
      "RunKilo se encuentra en fase de constitución y prueba. Los datos de la empresa y su inscripción se añadirán tras el registro. Los campos entre llaves son marcadores de posición y no son datos del proveedor.",
    status: "Constitución y prueba",
    language: "Idioma",
    placeholders: "marcadores pendientes",
    languages: { de: "Deutsch", en: "English", fr: "Français", es: "Español" },
  },
};

export function legalUi(locale: string): LegalUi {
  return LEGAL_UI[locale as Locale] ?? LEGAL_UI.en;
}

const DE: Record<LegalKey, LegalDocument> = {
  impressum: {
    title: "Impressum",
    intro:
      "Angaben gemäß § 5 Digitale-Dienste-Gesetz (DDG). RunKilo befindet sich in Gründung und im Testbetrieb. In geschweiften Klammern markierte Felder sind Platzhalter und werden nach der Registrierung ersetzt.",
    sections: [
      { heading: "Anbieter", paragraphs: [T.legalName, T.street, `${T.postalCity}, Deutschland`] },
      { heading: "Kontakt", paragraphs: [`E-Mail: ${EMAIL}`, `Telefon: ${T.phone}`] },
      { heading: "Vertretungsberechtigte Person", paragraphs: [`Vertreten durch: ${T.responsiblePerson}`] },
      { heading: "Register", paragraphs: [`Registergericht: ${T.registerCourt}`, `Registernummer: ${T.registerNumber}`, "Ist keine Eintragung vorhanden, ist das ausdrücklich anzugeben."] },
      { heading: "Umsatzsteuer", paragraphs: [`USt-IdNr. gemäß § 27a UStG: ${T.vatStatus}`, "Bei Kleinunternehmern ist stattdessen der Hinweis auf § 19 UStG aufzunehmen."] },
      { heading: "Verantwortlich für den Inhalt nach § 18 Abs. 2 MStV", paragraphs: [`${T.responsiblePerson}, ${T.postalCity}, ${EMAIL}`] },
      { heading: "Haftung für Inhalte und Links", paragraphs: ["Als Diensteanbieter sind wir für eigene Inhalte auf diesen Seiten nach den allgemeinen Gesetzen verantwortlich. Wir sind jedoch nicht verpflichtet, übermittelte oder gespeicherte fremde Informationen zu überwachen.", "Für Links auf fremde Seiten sind wir nur verantwortlich, wenn wir von der Rechtswidrigkeit Kenntnis haben und die Links nicht entfernen."] },
      { heading: "Urheberrecht", paragraphs: ["Texte, Gestaltung und Grafiken dieser Seiten sind urheberrechtlich geschützt. Eine Verwendung außerhalb der Schranken des Urheberrechts bedarf unserer Zustimmung."] },
      { heading: "Streitbeilegung", paragraphs: [T.disputeResolution] },
    ],
  },
  datenschutz: {
    title: "Datenschutzerklärung",
    intro: "Hinweise nach Art. 13 und 14 DSGVO. RunKilo befindet sich in Gründung und im Testbetrieb. Die in geschweiften Klammern markierten Stellen sind Platzhalter und werden nach der Registrierung geprüft und ergänzt.",
    sections: [
      { heading: "Verantwortlicher", paragraphs: [`${T.legalName}, ${T.street}, ${T.postalCity}, Deutschland`, `E-Mail: ${EMAIL}`, `Telefon: ${T.phone}`] },
      { heading: "Datenschutzbeauftragter", paragraphs: [`${T.dpo} (ist kein Beauftragter bestellt, ist das ausdrücklich zu sagen)`] },
      { heading: "Welche Daten wir verarbeiten", paragraphs: ["Registrierung und Zahlung: E-Mail-Adresse, Name, Telefonnummer nur mit Einwilligung, optionaler Firmenname, Zahlungs- und Rechnungsdaten.", "Nutzung: Chat-Nachrichten, Aufgabenläufe, Freigabeentscheidungen und Nutzungskontingente.", "Betrieb: IP-Adresse, Zeitstempel, Geräte- und Browserdaten sowie Sicherheitsprotokolle."] },
      { heading: "Zwecke und Rechtsgrundlagen", paragraphs: ["Vertragserfüllung und Zahlungsabwicklung: Art. 6 Abs. 1 lit. b DSGVO.", "Betriebssicherheit und Auswertung des Nutzungsverhaltens: Art. 6 Abs. 1 lit. f DSGVO.", "Freiwillige Angaben und optionale Cookies: Art. 6 Abs. 1 lit. a DSGVO, widerruflich jederzeit.", "Gesetzliche Aufbewahrungspflichten: Art. 6 Abs. 1 lit. c DSGVO."] },
      { heading: "Empfänger und Auftragsverarbeiter", paragraphs: ["Authentifizierung: Clerk. Zahlungen: Stripe. Hosting: Vercel. Datenbank: Prisma Postgres, Region Frankfurt. Transaktions-E-Mail: Resend.", T.processorStatus, "Eine Weitergabe an Dritte erfolgt nur, wenn sie gesetzlich erlaubt ist oder Sie eingewilligt haben."] },
      { heading: "Cookies und Session-Speicher", paragraphs: ["Notwendige Cookies und Session-Speicher halten den Betrieb und Ihre Anmeldung aufrecht.", T.analyticsCookies] },
      { heading: "Speicherdauer", paragraphs: [T.retention] },
      { heading: "Ihre Rechte", paragraphs: ["Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung, Datenübertragbarkeit und Widerspruch. Bitte schreiben Sie an " + EMAIL + ".", "Erteilte Einwilligungen können Sie jederzeit mit Wirkung für die Zukunft widerrufen.", `Beschwerderecht bei einer Aufsichtsbehörde: ${T.supervisoryAuthority}`] },
      { heading: "Änderungen dieser Erklärung", paragraphs: ["Wir passen diese Erklärung an, wenn sich unsere Verarbeitung oder die Rechtslage ändert. Die jeweils aktuelle Fassung steht unter dieser Adresse."] },
    ],
  },
  widerruf: {
    title: "Widerrufsbelehrung",
    intro: "RunKilo befindet sich in Gründung und im Testbetrieb. Die in geschweiften Klammern markierten Stellen sind Platzhalter; sie werden nach der Registrierung von Inhaber und Rechtsberatung bestätigt.",
    sections: [
      { heading: "Widerrufsrecht", paragraphs: ["Sie haben das Recht, binnen vierzehn Tagen ohne Angabe von Gründen diesen Vertrag zu widerrufen.", "Die Widerrufsfrist beträgt vierzehn Tage ab dem Tag des Vertragsabschlusses."] },
      { heading: "Ausübung des Widerrufs", paragraphs: [`Um Ihr Widerrufsrecht auszuüben, informieren Sie uns bitte an: ${T.withdrawalAddress}`, `Sie können dafür das Muster-Widerrufsformular verwenden: ${T.withdrawalForm}`] },
      { heading: "Digitale Dienstleistungen", paragraphs: ["RunKilo stellt digitale Arbeitsplätze und geplante Assistentenläufe unmittelbar nach Zahlung bereit.", T.performanceConsent] },
      { heading: "Folgen des Widerrufs", paragraphs: [T.refundTerms] },
      { heading: "Muster-Widerrufsformular", paragraphs: ["Wenn Sie den Vertrag widerrufen wollen, füllen Sie bitte dieses Formular aus und senden Sie es zurück.", `An: ${T.withdrawalAddress}`, "Hiermit widerrufe(n) ich/wir den von mir/uns abgeschlossenen Vertrag über die Erbringung der folgenden Dienstleistung.", "Bestellt am / erhalten am, Name des Verbrauchers, Anschrift des Verbrauchers, Unterschrift (bei schriftlicher Übermittlung), Datum."] },
    ],
  },
};

const EN: Record<LegalKey, LegalDocument> = {
  impressum: {
    title: "Legal notice",
    intro: "Information under section 5 of the German Digital Services Act. RunKilo is in its founding and testing phase. Fields in curly brackets are placeholders and will be replaced after registration.",
    sections: [
      { heading: "Provider", paragraphs: [T.legalName, T.street, `${T.postalCity}, Germany`] },
      { heading: "Contact", paragraphs: [`Email: ${EMAIL}`, `Phone: ${T.phone}`] },
      { heading: "Authorised representative", paragraphs: [`Represented by: ${T.responsiblePerson}`] },
      { heading: "Register", paragraphs: [`Register court: ${T.registerCourt}`, `Registration number: ${T.registerNumber}`, "If there is no registration, this must be stated explicitly."] },
      { heading: "VAT", paragraphs: [`VAT ID under section 27a UStG: ${T.vatStatus}`, "For small businesses, the notice under section 19 UStG must be given instead."] },
      { heading: "Responsible for content under section 18(2) MStV", paragraphs: [`${T.responsiblePerson}, ${T.postalCity}, ${EMAIL}`] },
      { heading: "Liability for content and links", paragraphs: ["As a service provider we are responsible for our own content on these pages under general law. We are not obliged to monitor transmitted or stored third-party information.", "We are responsible for links to external pages only if we know of the unlawful content and fail to remove the link."] },
      { heading: "Copyright", paragraphs: ["Texts, design and graphics on these pages are protected by copyright. Use outside the limits of copyright law requires our consent."] },
      { heading: "Dispute resolution", paragraphs: [T.disputeResolution] },
    ],
  },
  datenschutz: {
    title: "Privacy policy",
    intro: "Notice under Articles 13 and 14 GDPR. RunKilo is in its founding and testing phase. Fields in curly brackets are placeholders and will be reviewed and completed after registration.",
    sections: [
      { heading: "Controller", paragraphs: [`${T.legalName}, ${T.street}, ${T.postalCity}, Germany`, `Email: ${EMAIL}`, `Phone: ${T.phone}`] },
      { heading: "Data protection officer", paragraphs: [`${T.dpo} (if no officer is appointed, this must be stated explicitly)`] },
      { heading: "Data we process", paragraphs: ["Registration and payment: email address, name, phone number only with consent, optional company name, payment and invoice data.", "Use: chat messages, scheduled runs, approval decisions and usage credits.", "Operation: IP address, timestamps, device and browser data, and security logs."] },
      { heading: "Purposes and legal bases", paragraphs: ["Contract performance and payment: Article 6(1)(b) GDPR.", "Operational security and usage analysis: Article 6(1)(f) GDPR.", "Voluntary details and optional cookies: Article 6(1)(a) GDPR, withdrawable at any time.", "Legal retention duties: Article 6(1)(c) GDPR."] },
      { heading: "Recipients and processors", paragraphs: ["Authentication: Clerk. Payments: Stripe. Hosting: Vercel. Database: Prisma Postgres, Frankfurt region. Transactional email: Resend.", T.processorStatus, "We disclose data to third parties only where the law permits it or you have consented."] },
      { heading: "Cookies and session storage", paragraphs: ["Necessary cookies and session storage keep the service running and your sign-in active.", T.analyticsCookies] },
      { heading: "Retention", paragraphs: [T.retention] },
      { heading: "Your rights", paragraphs: ["Access, rectification, erasure, restriction of processing, data portability and objection. Write to " + EMAIL + ".", "You may withdraw consent at any time with effect for the future.", `Right to complain to a supervisory authority: ${T.supervisoryAuthority}`] },
      { heading: "Changes to this notice", paragraphs: ["We update this notice when our processing or the legal position changes. The current version is available at this address."] },
    ],
  },
  widerruf: {
    title: "Withdrawal notice",
    intro: "RunKilo is in its founding and testing phase. Fields in curly brackets are placeholders and will be confirmed by the owner and legal adviser after registration.",
    sections: [
      { heading: "Right of withdrawal", paragraphs: ["You have the right to withdraw from this contract within fourteen days without giving any reason.", "The withdrawal period is fourteen days from the day the contract is concluded."] },
      { heading: "How to withdraw", paragraphs: [`To exercise your right of withdrawal, please inform us at: ${T.withdrawalAddress}`, `You may use the model withdrawal form: ${T.withdrawalForm}`] },
      { heading: "Digital services", paragraphs: ["RunKilo provides digital workspaces and scheduled assistant runs immediately after payment.", T.performanceConsent] },
      { heading: "Consequences of withdrawal", paragraphs: [T.refundTerms] },
      { heading: "Model withdrawal form", paragraphs: ["If you wish to withdraw from the contract, please complete and return this form.", `To: ${T.withdrawalAddress}`, "I/We hereby withdraw from the contract concluded by me/us for the provision of the following service.", "Ordered on / received on, consumer name, consumer address, signature (for written submission), date."] },
    ],
  },
};

const FR: Record<LegalKey, LegalDocument> = {
  impressum: {
    title: "Mentions légales",
    intro: "Informations prévues à l'article 5 de la loi allemande sur les services numériques. RunKilo est en phase de création et de test. Les champs entre accolades sont des espaces réservés et seront remplacés après l'immatriculation.",
    sections: [
      { heading: "Fournisseur", paragraphs: [T.legalName, T.street, `${T.postalCity}, Allemagne`] },
      { heading: "Contact", paragraphs: [`Courriel : ${EMAIL}`, `Téléphone : ${T.phone}`] },
      { heading: "Représentant habilité", paragraphs: [`Représenté par : ${T.responsiblePerson}`] },
      { heading: "Registre", paragraphs: [`Tribunal d'immatriculation : ${T.registerCourt}`, `Numéro d'immatriculation : ${T.registerNumber}`, "En l'absence d'immatriculation, cela doit être indiqué explicitement."] },
      { heading: "Taxe sur la valeur ajoutée", paragraphs: [`Numéro de TVA selon l'article 27a UStG : ${T.vatStatus}`, "Pour les petites entreprises, la mention de l'article 19 UStG doit être utilisée à la place."] },
      { heading: "Responsable du contenu selon l'article 18, alinéa 2 MStV", paragraphs: [`${T.responsiblePerson}, ${T.postalCity}, ${EMAIL}`] },
      { heading: "Responsabilité pour les contenus et les liens", paragraphs: ["En tant que fournisseur de services, nous sommes responsables de nos propres contenus sur ces pages conformément au droit général. Nous ne sommes pas tenus de surveiller les informations tierces transmises ou stockées.", "Nous ne sommes responsables des liens vers des pages externes que si nous connaissons leur caractère illicite et ne les retirons pas."] },
      { heading: "Droits d'auteur", paragraphs: ["Les textes, la conception et les graphiques de ces pages sont protégés par le droit d'auteur. Toute utilisation en dehors des limites légales nécessite notre accord."] },
      { heading: "Résolution des litiges", paragraphs: [T.disputeResolution] },
    ],
  },
  datenschutz: {
    title: "Politique de confidentialité",
    intro: "Informations conformément aux articles 13 et 14 du RGPD. RunKilo est en phase de création et de test. Les champs entre accolades sont des espaces réservés qui seront vérifiés et complétés après l'immatriculation.",
    sections: [
      { heading: "Responsable du traitement", paragraphs: [`${T.legalName}, ${T.street}, ${T.postalCity}, Allemagne`, `Courriel : ${EMAIL}`, `Téléphone : ${T.phone}`] },
      { heading: "Délégué à la protection des données", paragraphs: [`${T.dpo} (si aucun délégué n'est désigné, il faut le dire explicitement)`] },
      { heading: "Données traitées", paragraphs: ["Inscription et paiement : adresse électronique, nom, numéro de téléphone uniquement avec consentement, nom de société facultatif, données de paiement et de facturation.", "Utilisation : messages de discussion, exécutions planifiées, décisions d'approbation et crédits d'utilisation.", "Exploitation : adresse IP, horodatage, données de l'appareil et du navigateur, journaux de sécurité."] },
      { heading: "Finalités et bases légales", paragraphs: ["Exécution du contrat et paiement : article 6, paragraphe 1, point b du RGPD.", "Sécurité opérationnelle et analyse de l'utilisation : article 6, paragraphe 1, point f du RGPD.", "Données volontaires et cookies facultatifs : article 6, paragraphe 1, point a du RGPD, révocables à tout moment.", "Obligations légales de conservation : article 6, paragraphe 1, point c du RGPD."] },
      { heading: "Destinataires et sous-traitants", paragraphs: ["Authentification : Clerk. Paiements : Stripe. Hébergement : Vercel. Base de données : Prisma Postgres, région Francfort. Courriel transactionnel : Resend.", T.processorStatus, "Les données ne sont transmises à des tiers que si la loi l'autorise ou si vous avez consenti."] },
      { heading: "Cookies et stockage de session", paragraphs: ["Les cookies nécessaires et le stockage de session maintiennent le service et votre connexion actifs.", T.analyticsCookies] },
      { heading: "Durée de conservation", paragraphs: [T.retention] },
      { heading: "Vos droits", paragraphs: ["Accès, rectification, effacement, limitation du traitement, portabilité et opposition. Écrivez à " + EMAIL + ".", "Vous pouvez révoquer un consentement à tout moment pour l'avenir.", `Droit de plainte auprès d'une autorité de contrôle : ${T.supervisoryAuthority}`] },
      { heading: "Modifications de la présente politique", paragraphs: ["Nous mettons cette politique à jour lorsque notre traitement ou la situation juridique change. La version actuelle est disponible à cette adresse."] },
    ],
  },
  widerruf: {
    title: "Droit de rétractation",
    intro: "RunKilo est en phase de création et de test. Les champs entre accolades sont des espaces réservés qui seront confirmés par le propriétaire et un conseiller juridique après l'immatriculation.",
    sections: [
      { heading: "Droit de rétractation", paragraphs: ["Vous avez le droit de vous rétracter du présent contrat dans un délai de quatorze jours sans donner de motif.", "Le délai de rétractation est de quatorze jours à compter du jour de la conclusion du contrat."] },
      { heading: "Exercice de la rétractation", paragraphs: [`Pour exercer votre droit de rétractation, veuillez nous informer à l'adresse : ${T.withdrawalAddress}`, `Vous pouvez utiliser le modèle de formulaire de rétractation : ${T.withdrawalForm}`] },
      { heading: "Services numériques", paragraphs: ["RunKilo fournit des espaces de travail numériques et des exécutions d'assistants planifiées immédiatement après le paiement.", T.performanceConsent] },
      { heading: "Conséquences de la rétractation", paragraphs: [T.refundTerms] },
      { heading: "Modèle de formulaire de rétractation", paragraphs: ["Si vous souhaitez vous rétracter du contrat, veuillez remplir et renvoyer ce formulaire.", `À : ${T.withdrawalAddress}`, "Je/nous rétracte(s) par la présente du contrat conclu concernant la prestation du service suivant.", "Commandé le / reçu le, nom du consommateur, adresse du consommateur, signature (en cas d'envoi écrit), date."] },
    ],
  },
};

const ES: Record<LegalKey, LegalDocument> = {
  impressum: {
    title: "Aviso legal",
    intro: "Información según el artículo 5 de la Ley Alemana de Servicios Digitales. RunKilo se encuentra en fase de constitución y prueba. Los campos entre llaves son marcadores de posición y se sustituirán tras el registro.",
    sections: [
      { heading: "Proveedor", paragraphs: [T.legalName, T.street, `${T.postalCity}, Alemania`] },
      { heading: "Contacto", paragraphs: [`Correo: ${EMAIL}`, `Teléfono: ${T.phone}`] },
      { heading: "Representante autorizado", paragraphs: [`Representado por: ${T.responsiblePerson}`] },
      { heading: "Registro", paragraphs: [`Registro mercantil: ${T.registerCourt}`, `Número de registro: ${T.registerNumber}`, "Si no existe inscripción, debe indicarse expresamente."] },
      { heading: "Impuesto sobre el valor añadido", paragraphs: [`NIF-IVA según el artículo 27a UStG: ${T.vatStatus}`, "Para pequeñas empresas debe utilizarse la mención del artículo 19 UStG."] },
      { heading: "Responsable del contenido según el artículo 18, apartado 2 MStV", paragraphs: [`${T.responsiblePerson}, ${T.postalCity}, ${EMAIL}`] },
      { heading: "Responsabilidad por contenidos y enlaces", paragraphs: ["Como proveedor de servicios somos responsables de nuestros propios contenidos en estas páginas conforme al derecho general. No estamos obligados a supervisar información de terceros transmitida o almacenada.", "Solo somos responsables de los enlaces a páginas externas si conocemos su ilicitud y no los retiramos."] },
      { heading: "Derechos de autor", paragraphs: ["Los textos, el diseño y los gráficos de estas páginas están protegidos. Su uso fuera de los límites legales requiere nuestro consentimiento."] },
      { heading: "Resolución de litigios", paragraphs: [T.disputeResolution] },
    ],
  },
  datenschutz: {
    title: "Política de privacidad",
    intro: "Información conforme a los artículos 13 y 14 del RGPD. RunKilo se encuentra en fase de constitución y prueba. Los campos entre llaves son marcadores de posición que se revisarán y completarán tras el registro.",
    sections: [
      { heading: "Responsable del tratamiento", paragraphs: [`${T.legalName}, ${T.street}, ${T.postalCity}, Alemania`, `Correo: ${EMAIL}`, `Teléfono: ${T.phone}`] },
      { heading: "Delegado de protección de datos", paragraphs: [`${T.dpo} (si no se ha designado delegado, debe indicarse expresamente)`] },
      { heading: "Datos que tratamos", paragraphs: ["Registro y pago: correo electrónico, nombre, teléfono solo con consentimiento, nombre de empresa opcional, datos de pago y facturación.", "Uso: mensajes de chat, ejecuciones programadas, decisiones de aprobación y créditos de uso.", "Operación: dirección IP, marcas de tiempo, datos del dispositivo y del navegador, registros de seguridad."] },
      { heading: "Finalidades y bases jurídicas", paragraphs: ["Ejecución del contrato y pago: artículo 6.1.b del RGPD.", "Seguridad operativa y análisis de uso: artículo 6.1.f del RGPD.", "Datos voluntarios y cookies opcionales: artículo 6.1.a del RGPD, revocables en cualquier momento.", "Obligaciones legales de conservación: artículo 6.1.c del RGPD."] },
      { heading: "Destinatarios y encargados", paragraphs: ["Autenticación: Clerk. Pagos: Stripe. Alojamiento: Vercel. Base de datos: Prisma Postgres, región Fráncfort. Correo transaccional: Resend.", T.processorStatus, "Solo comunicamos datos a terceros cuando la ley lo permite o usted ha consentido."] },
      { heading: "Cookies y almacenamiento de sesión", paragraphs: ["Las cookies necesarias y el almacenamiento de sesión mantienen el servicio y su sesión activos.", T.analyticsCookies] },
      { heading: "Plazo de conservación", paragraphs: [T.retention] },
      { heading: "Sus derechos", paragraphs: ["Acceso, rectificación, supresión, limitación del tratamiento, portabilidad y oposición. Escriba a " + EMAIL + ".", "Puede retirar el consentimiento en cualquier momento con efectos futuros.", `Derecho a reclamar ante una autoridad de control: ${T.supervisoryAuthority}`] },
      { heading: "Cambios en esta política", paragraphs: ["Actualizamos esta política cuando cambia nuestro tratamiento o la situación jurídica. La versión actual está disponible en esta dirección."] },
    ],
  },
  widerruf: {
    title: "Derecho de desistimiento",
    intro: "RunKilo se encuentra en fase de constitución y prueba. Los campos entre llaves son marcadores de posición que serán confirmados por el propietario y un asesor jurídico tras el registro.",
    sections: [
      { heading: "Derecho de desistimiento", paragraphs: ["Tiene derecho a desistir del presente contrato en un plazo de catorce días sin necesidad de justificación.", "El plazo de desistimiento es de catorce días desde el día de la celebración del contrato."] },
      { heading: "Ejercicio del desistimiento", paragraphs: [`Para ejercer su derecho de desistimiento, infórmenos en: ${T.withdrawalAddress}`, `Puede utilizar el modelo de formulario de desistimiento: ${T.withdrawalForm}`] },
      { heading: "Servicios digitales", paragraphs: ["RunKilo proporciona espacios de trabajo digitales y ejecuciones de asistentes programadas inmediatamente después del pago.", T.performanceConsent] },
      { heading: "Consecuencias del desistimiento", paragraphs: [T.refundTerms] },
      { heading: "Modelo de formulario de desistimiento", paragraphs: ["Si desea desistir del contrato, rellene y devuelva este formulario.", `A: ${T.withdrawalAddress}`, "Por la presente desisto del contrato celebrado relativo a la prestación del siguiente servicio.", "Pedido el / recibido el, nombre del consumidor, dirección del consumidor, firma (en caso de envío por escrito), fecha."] },
    ],
  },
};

const DOCUMENTS: Record<Locale, Record<LegalKey, LegalDocument>> = { de: DE, en: EN, fr: FR, es: ES };

export function getLegalDocument(locale: string, key: LegalKey): LegalDocument {
  return DOCUMENTS[locale as Locale]?.[key] ?? EN[key];
}

/** German originals, kept as the canonical set for token consistency checks. */
export const LEGAL_DOCUMENTS = [DE.impressum, DE.datenschutz, DE.widerruf] as const;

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

export { LOCALES as LEGAL_LOCALES };

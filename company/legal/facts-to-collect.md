# RunKilo legal facts to collect

Status: **not collected yet, intentionally**. Founder decision: register only when the first 3 to 5 payments are pending.
The pages in `src/lib/legal-content.ts` are public during founding and testing. They state that status and keep the marked placeholders visible for everyone. No legal facts are invented. This document is a checklist, not legal advice. Once real payments arrive, completing these fields becomes urgent.

## How to fill

1. Collect the facts below after registration is decided.
2. Replace each token in `src/lib/legal-content.ts` with the real value.
3. Run `npm test`. `tests/legal-content.test.ts` guards the structure and token map.
4. Remove `FOUNDING_NOTICE` and the placeholder banner from `src/components/landing/legal-page.tsx` only after owner and legal review.
5. Links in the landing footer already point to `/impressum`, `/datenschutz` and `/widerruf`. These pages are indexable during founding and testing by owner decision.

## Facts

| Token | Needed fact | Where to get it | Status |
| --- | --- | --- | --- |
| `{{LEGAL_NAME}}` | Full legal name of the business | Registration documents or ID | open |
| `{{STREET_ADDRESS}}` | Street and house number of the business address | Registration documents, invoice header | open |
| `{{POSTAL_CITY}}` | Postcode and city | Registration documents | open |
| `{{PHONE}}` | Business phone number for enquiries | Owner phone or business line | open |
| `{{REGISTER_COURT}}` | Register court, or "not registered" | Handelsregister / Gewerbeanmeldung | open |
| `{{REGISTER_NUMBER}}` | Register number, or "not registered" | Handelsregister / Gewerbeanmeldung | open |
| `{{VAT_STATUS}}` | VAT ID, or "exempt under § 19 UStG (Kleinunternehmerregelung)" | Steuerberater / Finanzamt | open |
| `{{RESPONSIBLE_PERSON}}` | Person authorised to represent the business | Owner / managing director | open |
| `{{DPO_CONTACT}}` | Data protection officer contact, or "none appointed" | Owner decision; legal advice if unsure | open |
| `{{SUPERVISORY_AUTHORITY}}` | Competent state data protection authority | State where the business is registered | open |
| `{{DISPUTE_RESOLUTION}}` | Whether the business takes part in consumer arbitration proceedings | Owner decision / legal advice | open |
| `{{PROCESSOR_STATUS}}` | Confirmation that data processing agreements exist with Clerk, Stripe, Vercel, Prisma, Resend | Vendor dashboards / contracts | open |
| `{{RETENTION_PERIODS}}` | Concrete retention periods per data category, including German tax retention | Owner + Steuerberater | open |
| `{{ANALYTICS_COOKIES}}` | Whether optional analytics cookies are set, and on what consent | Product decision; GA4 currently off | open |
| `{{WITHDRAWAL_ADDRESS}}` | Name, address and email for withdrawal notices | Same as Impressum contact | open |
| `{{WITHDRAWAL_FORM}}` | Link to the model withdrawal form, or keep the inline form | Owner decision | open |
| `{{PERFORMANCE_CONSENT}}` | Confirm explicit consent to immediate performance and loss of withdrawal right under § 356 Abs. 5 BGB, or change the checkout to allow withdrawal | Legal advice + checkout change | open |
| `{{REFUND_TERMS}}` | Refund rules where services already started; no-refund policy must be legally reviewed | Owner decision + legal advice | open |

## Decisions to make before publication

- Kleinunternehmerregelung or regular VAT. This changes invoices and part of the Impressum.
- Whether a data protection officer is legally required for this business size.
- Whether to join a consumer arbitration body.
- Whether to keep the no-refund policy stated in the offer, and how it interacts with the statutory withdrawal right for digital services.
- Whether optional analytics cookies will ever be enabled. Today only necessary cookies and session storage are used.
- Who signs off the final German texts and the English/French/Spanish summaries.

## Public routes already in place

- `/en/impressum`, `/de/impressum`, `/fr/impressum`, `/es/impressum`
- `/en/datenschutz`, `/de/datenschutz`, `/fr/datenschutz`, `/es/datenschutz`
- `/en/widerruf`, `/de/widerruf`, `/fr/widerruf`, `/es/widerruf`

The text is German on all locales by design: these are German statutory notices. Localised summaries can follow after the German originals are approved.

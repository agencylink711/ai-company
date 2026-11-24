/**
 * Pure validation for customer contact details captured during onboarding.
 *
 * No `server-only`, no DB, no Clerk: safe to import from server actions,
 * client components and tests. Phone numbers are stored verbatim; consent is
 * recorded separately as the timestamp it was given (service delivery and
 * support only, never marketing).
 */

export type ContactDetails = {
  name: string;
  phone: string;
  company?: string;
  consent: boolean;
};

export type ContactValidation =
  | { ok: true }
  | { ok: false; field: "name" | "phone" | "consent" };

/** Spaces, dashes, parentheses and a single leading '+' are formatting, not digits. */
export function phoneDigits(phone: string): string {
  if (typeof phone !== "string") return "";
  return phone.replace(/[\s\-()]/g, "").replace(/^\+/, "");
}

export function validateContactDetails(input: ContactDetails): ContactValidation {
  if (!input || typeof input.name !== "string" || input.name.trim().length === 0) {
    return { ok: false, field: "name" };
  }

  const digits = phoneDigits(input.phone);
  if (!/^\d{6,15}$/.test(digits)) {
    return { ok: false, field: "phone" };
  }

  if (input.consent !== true) {
    return { ok: false, field: "consent" };
  }

  return { ok: true };
}

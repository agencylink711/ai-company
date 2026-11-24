import "server-only";

import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";

const RESEND_API_URL = "https://api.resend.com/emails";

export function isEmailConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM);
}

export function appBaseUrl(): string {
  return process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
}

/** Sends via Resend's REST API. Returns false when unconfigured or on failure — never throws. */
export async function sendEmail(opts: {
  to: string | string[];
  subject: string;
  text: string;
  html?: string;
}): Promise<boolean> {
  if (!isEmailConfigured()) return false;
  try {
    const res = await fetch(RESEND_API_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: process.env.EMAIL_FROM,
        to: Array.isArray(opts.to) ? opts.to : [opts.to],
        subject: opts.subject,
        text: opts.text,
        ...(opts.html ? { html: opts.html } : {}),
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

/** Resolve the founder address for owner notifications. Overridable via env. */
async function assistanceOwnerEmail(): Promise<string | null> {
  const configured = process.env.ASSISTANCE_NOTIFY_EMAIL?.trim();
  if (configured) return configured;
  const [row] = await db
    .select({ email: users.email })
    .from(users)
    .where(eq(users.isSuperuser, true))
    .limit(1);
  return row?.email ?? null;
}

/**
 * Notify the founder that a client paid for assistance. The founder contacts
 * the client with the stored email and phone; no meeting time is invented.
 * Never throws so a mail failure cannot break webhook processing.
 */
export async function notifyAssistanceBooking(opts: {
  clientEmail: string;
  clientName: string | null;
  clientPhone: string | null;
  eventId: string;
}): Promise<void> {
  if (!isEmailConfigured()) return;
  try {
    const to = await assistanceOwnerEmail();
    if (!to) return;
    const name = opts.clientName?.trim() || "Unnamed client";
    const phone = opts.clientPhone?.trim() || "not provided";
    const text = [
      "A client paid for RunKilo assistance.",
      "",
      `Name: ${name}`,
      `Email: ${opts.clientEmail}`,
      `Phone: ${phone}`,
      `Stripe event: ${opts.eventId}`,
      "",
      "Contact the client using the email and phone above to arrange help.",
    ].join("\n");
    await sendEmail({
      to,
      subject: `Assistance booked by ${name}`,
      text,
    });
  } catch {
    // Email must never break webhook processing.
  }
}

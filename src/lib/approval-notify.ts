import "server-only";

import { eq } from "drizzle-orm";
import { db } from "@/db";
import { orgs, users } from "@/db/schema";
import { appBaseUrl, isEmailConfigured, sendEmail } from "@/lib/email";

/** Best-effort: email the org owner that an employee is waiting on an approval. Never throws. */
export async function notifyOwnerApproval(opts: {
  orgId: string;
  summary: string;
}): Promise<void> {
  if (!isEmailConfigured()) return;
  try {
    const [row] = await db
      .select({ email: users.email, orgName: orgs.name })
      .from(orgs)
      .innerJoin(users, eq(orgs.userId, users.id))
      .where(eq(orgs.id, opts.orgId))
      .limit(1);
    if (!row) return;
    const inbox = `${appBaseUrl()}/dashboard`;
    const text = `An AI employee assistant in ${row.orgName} is waiting for your approval.\n\n${opts.summary}\n\nDecide in your dashboard: ${inbox}`;
    const html = `<p>An AI employee assistant in <strong>${row.orgName}</strong> is waiting for your approval.</p><blockquote>${opts.summary}</blockquote><p><a href="${inbox}">Decide in your dashboard</a></p>`;
    await sendEmail({
      to: row.email,
      subject: `Approval needed: ${opts.summary}`,
      text,
      html,
    });
  } catch {
    // Email must never break the approval flow.
  }
}

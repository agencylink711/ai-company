import { redirect } from "next/navigation";
import { getActiveOrg } from "@/lib/org-context";

/** Legacy URL — integrations are org-scoped now; forward to the active org. */
export default async function IntegrationsRedirect({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const org = await getActiveOrg();
  if (org) redirect(`/${locale}/org/${org.slug}/integrations`);
  redirect(`/${locale}/dashboard`);
}

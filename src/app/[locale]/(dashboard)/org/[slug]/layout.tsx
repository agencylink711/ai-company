import type { ReactNode } from "react";
import { ActiveOrgCookieSync } from "@/components/dashboard/active-org-sync";

export default async function OrgLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return (
    <>
      <ActiveOrgCookieSync slug={slug} />
      {children}
    </>
  );
}

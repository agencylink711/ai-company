import { redirect } from "next/navigation";
import { listOrgsForUser } from "@/lib/org-service";

export default async function RunsRedirectPage() {
  const orgs = await listOrgsForUser();
  redirect(orgs.length > 0 ? `/org/${orgs[0].slug}/runs` : "/dashboard");
}

import { redirect } from "next/navigation";
import { listOrgsForUser } from "@/lib/org-service";

export default async function AgentsRedirectPage() {
  const orgs = await listOrgsForUser();
  redirect(orgs.length > 0 ? `/org/${orgs[0].slug}/agents` : "/dashboard");
}

import { Badge } from "@/components/ui/badge";
import { getOrCreateDashboardUser } from "@/lib/user-service";
import { listOrgsForUser } from "@/lib/org-service";
import { PLANS } from "@/lib/billing";
import { Link } from "@/i18n/navigation";

export default async function ProfilePage() {
  const user = await getOrCreateDashboardUser();
  const orgs = await listOrgsForUser();
  const planName = PLANS[user.plan]?.name ?? user.plan;

  return (
    <main className="flex-1 space-y-6 p-8">
      <div>
        <h1 className="text-2xl font-semibold">Profile</h1>
        <p className="text-muted-foreground mt-2 text-sm">
          Your account — shared across all your organisations.
        </p>
      </div>

      <div className="max-w-2xl space-y-4">
        <div className="rounded-lg border p-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-lg font-semibold">
                {user.name ?? "Unnamed user"}
              </p>
              <p className="text-muted-foreground text-sm">{user.email}</p>
            </div>
            <div className="flex gap-2">
              <Badge variant="secondary" className="capitalize">
                {planName} plan
              </Badge>
              {user.isSuperuser && <Badge>superuser</Badge>}
            </div>
          </div>
          <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
            <div>
              <dt className="text-muted-foreground">Assistant credits</dt>
              <dd className="font-medium">{user.isSuperuser ? "∞" : user.agentCredits}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Usage credits</dt>
              <dd className="font-medium">{user.isSuperuser ? "∞" : user.usageCredits}</dd>
            </div>
          </dl>
          <p className="text-muted-foreground mt-4 text-xs">
            Plan, billing and credits are managed in{" "}
            <Link href="/settings" className="text-primary underline">
              Settings
            </Link>
            . Account security (password, sessions, connected Google account) is
            managed by your Clerk sign-in — use the account button in the top
            right corner.
          </p>
        </div>

        <div className="rounded-lg border p-5">
          <p className="mb-3 text-sm font-medium">
            Your organisations ({orgs.length})
          </p>
          <ul className="space-y-2">
            {orgs.map((o) => (
              <li
                key={o.slug}
                className="flex items-center justify-between rounded-md border px-3 py-2 text-sm"
              >
                <span className="font-medium">{o.name}</span>
                <Link
                  href={`/org/${o.slug}`}
                  className="text-muted-foreground text-xs text-primary underline"
                >
                  Open organisation
                </Link>
              </li>
            ))}
            {orgs.length === 0 && (
              <li className="text-muted-foreground text-sm">
                No organisation yet — hire a team from the dashboard.
              </li>
            )}
          </ul>
          <p className="text-muted-foreground mt-3 text-xs">
            Each organisation has its own agents, integrations, settings and
            analytics. Use the sidebar switcher to move between them.
          </p>
        </div>
      </div>
    </main>
  );
}
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { getOrCreateDashboardUser } from "@/lib/user-service";
import { PLANS, CHECKOUTABLE_PLANS, isBillingConfigured } from "@/lib/billing";
import { startCheckout, startBillingPortal } from "./actions";

type Props = {
  searchParams: Promise<{ checkout?: string }>;
};

export default async function SettingsPage({ searchParams }: Props) {
  const { checkout } = await searchParams;

  const user = await getOrCreateDashboardUser();
  const currentPlan = PLANS[user.plan] ?? PLANS.free;
  const billingReady = isBillingConfigured();

  const usageMax = user.plan === "free" ? 200 : Math.max(user.usageCredits, 1);

  return (
    <main className="flex-1 space-y-6 p-8">
      <div>
        <h1 className="text-2xl font-semibold capitalize">Settings</h1>
        <p className="text-muted-foreground mt-2 text-sm">
          Manage your plan, billing and account.
        </p>
      </div>

      {checkout === "success" && (
        <div className="rounded-md border border-green-200 bg-green-50 p-4 text-sm text-green-800">
          Subscription activated. Your new plan and credits are live (a few
          seconds delay possible while payment processes).
        </div>
      )}
      {checkout === "cancel" && (
        <div className="rounded-md border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          Checkout was cancelled — no changes were made.
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Plan &amp; Billing</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-lg font-semibold">
                {currentPlan.name} plan
                {user.isSuperuser && (
                  <span className="ml-2 text-sm font-normal text-muted-foreground">
                    (superuser — unlimited)
                  </span>
                )}
              </p>
              <p className="text-muted-foreground mt-1 text-sm">
                {user.isSuperuser
                  ? "All limits are bypassed for superuser accounts."
                  : `${user.agentCredits} employee credits · ${user.usageCredits} usage credits remaining`}
              </p>
            </div>
            {user.stripeCustomerId && !user.isSuperuser && (
              <form action={startBillingPortal}>
                <Button variant="outline" size="sm" type="submit">
                  Manage subscription
                </Button>
              </form>
            )}
          </div>

          {!user.isSuperuser && (
            <div className="space-y-2">
              <div className="text-muted-foreground text-xs">
                Monthly usage credit consumption
              </div>
              <Progress value={Math.min(100, (user.usageCredits / usageMax) * 100)} />
            </div>
          )}

          {!billingReady && (
            <p className="text-muted-foreground text-sm">
              Upgrades are unavailable right now (billing not configured).
            </p>
          )}

          {!user.isSuperuser && billingReady && (
            <div className="grid gap-3 border-t pt-4 sm:grid-cols-2">
              {CHECKOUTABLE_PLANS.map((key) => {
                const plan = PLANS[key];
                const isCurrent = user.plan === key;
                return (
                  <div
                    key={key}
                    className="flex flex-col justify-between rounded-lg border p-4"
                  >
                    <div>
                      <p className="font-semibold">{plan.name}</p>
                      <p className="text-muted-foreground mt-1 text-sm">
                        {plan.monthlyAgentCredits} agent +{" "}
                        {plan.monthlyUsageCredits.toLocaleString("en-US")} usage
                        credits / month
                      </p>
                    </div>
                    <form action={startCheckout.bind(null, key)} className="mt-3">
                      <Button
                        type="submit"
                        size="sm"
                        variant={isCurrent ? "secondary" : "default"}
                        disabled={isCurrent}
                        className="w-full"
                      >
                        {isCurrent ? "Current plan" : `Upgrade to ${plan.name}`}
                      </Button>
                    </form>
                  </div>
                );
              })}
            </div>
          )}

          {user.isSuperuser && (
            <p className="text-muted-foreground border-t pt-4 text-sm">
              Concierge (custom) plans are handled by sales — contact
              hello@runkilo.com.
            </p>
          )}
        </CardContent>
      </Card>
    </main>
  );
}
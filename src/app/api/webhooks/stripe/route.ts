import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import type Stripe from "stripe";
import { eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { assistanceBookings, creditLedger, stripeEvents, users } from "@/db/schema";
import { getStripe, PLANS, PRICE_TO_PLAN, PRICE_TO_PRODUCT } from "@/lib/billing";
import { notifyAssistanceBooking } from "@/lib/email";
import { resolveProductKey } from "@/lib/checkout-policy";
import { creditDeltaForProduct, ONE_TIME_PRODUCTS } from "@/lib/pricing";

export const dynamic = "force-dynamic";

type GrantSource = "checkout" | "subscription_update" | "invoice_cycle";

async function applyPlanGrant(
  userId: string,
  planKey: string,
  source: GrantSource,
  eventId: string,
) {
  const plan = PLANS[planKey];
  if (!plan) throw new Error(`Unknown plan in webhook metadata: ${planKey}`);

  const [updated] = await db
    .update(users)
    .set({
      plan: planKey,
      agentCredits: sql`${users.agentCredits} + ${plan.monthlyAgentCredits}`,
      usageCredits: sql`${users.usageCredits} + ${plan.monthlyUsageCredits}`,
    })
    .where(eq(users.id, userId))
    .returning({ id: users.id });
  if (!updated) throw new Error(`Webhook grant: user ${userId} not found`);

  await db.insert(creditLedger).values({
    userId,
    delta: plan.monthlyAgentCredits,
    reason: "subscription",
    metadata: {
      plan: planKey,
      priceId: plan.priceId,
      agentCredits: plan.monthlyAgentCredits,
      usageCredits: plan.monthlyUsageCredits,
      source,
      eventId,
    },
  });
}

/** Atomic credit grant for a one-time payment, paired with one ledger row. */
async function applyOneTimeTopup(
  userId: string,
  productKey: string,
  eventId: string,
) {
  const product = ONE_TIME_PRODUCTS[productKey];
  if (!product || product.kind !== "credits") {
    throw new Error(`Not a credit product: ${productKey}`);
  }
  const delta = creditDeltaForProduct(productKey);

  // One transaction: a ledger failure rolls back the increment, so releasing
  // the event claim on error cannot cause a double grant on Stripe's retry.
  await db.transaction(async (tx) => {
    const [updated] = await tx
      .update(users)
      .set({
        agentCredits: sql`${users.agentCredits} + ${delta.agentCredits}`,
        usageCredits: sql`${users.usageCredits} + ${delta.usageCredits}`,
      })
      .where(eq(users.id, userId))
      .returning({ id: users.id });
    if (!updated) throw new Error(`Top-up grant: user ${userId} not found`);

    await tx.insert(creditLedger).values({
      userId,
      delta: delta.agentCredits,
      reason: "one_time_topup",
      metadata: {
        productKey,
        agentCredits: delta.agentCredits,
        usageCredits: delta.usageCredits,
        source: "checkout",
        eventId,
      },
    });
  });
}

async function resolveUserId(sub: Stripe.Subscription): Promise<string | null> {
  const metaId = sub.metadata?.userId;
  if (metaId) return metaId;
  if (typeof sub.customer !== "string") return null;
  const [row] = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.stripeCustomerId, sub.customer))
    .limit(1);
  return row?.id ?? null;
}

export async function POST(req: Request) {
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!webhookSecret) {
    return NextResponse.json(
      { error: "STRIPE_WEBHOOK_SECRET not configured" },
      { status: 503 },
    );
  }

  const signature = req.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json({ error: "Missing signature" }, { status: 400 });
  }

  const body = await req.text();
  let event: Stripe.Event;
  try {
    event = getStripe().webhooks.constructEvent(body, signature, webhookSecret);
  } catch (err) {
    return NextResponse.json(
      { error: `Signature verification failed: ${(err as Error).message}` },
      { status: 400 },
    );
  }

  // Idempotency: claim the event ID first; if the claim row already exists,
  // this delivery was already processed.
  const claimed = await db
    .insert(stripeEvents)
    .values({ id: event.id })
    .onConflictDoNothing()
    .returning({ id: stripeEvents.id });
  if (claimed.length === 0) {
    return NextResponse.json({ received: true, duplicate: true });
  }

  let completedCheckout = false;
  try {
    switch (event.type) {
      case "checkout.session.completed": {
        completedCheckout = true;
        const session = event.data.object;
        const metadata = session.metadata ?? {};
        const userId = typeof metadata.userId === "string" ? metadata.userId : null;

        if (session.mode === "payment") {
          // Event ID was claimed before the switch, so both modes are deduped.
          // The booking unique index is a second guard against a replay.
          if (userId) {
            const priceId = session.line_items?.data?.[0]?.price?.id;
            let productKey = resolveProductKey(metadata);
            if (!productKey && priceId && Object.hasOwn(PRICE_TO_PRODUCT, priceId)) {
              productKey = PRICE_TO_PRODUCT[priceId];
            }
            if (productKey) {
              const product = ONE_TIME_PRODUCTS[productKey];
              if (product.kind === "credits") {
                await applyOneTimeTopup(userId, productKey, event.id);
              } else {
                // One booking per event. The unique index and the event claim
                // both guard against a replayed webhook creating a second row.
                const [booking] = await db
                  .insert(assistanceBookings)
                  .values({
                    userId,
                    stripeEventId: event.id,
                    status: "pending",
                  })
                  .onConflictDoNothing()
                  .returning({ id: assistanceBookings.id });
                if (booking) {
                  const [client] = await db
                    .select({ email: users.email, name: users.name, phone: users.phone })
                    .from(users)
                    .where(eq(users.id, userId))
                    .limit(1);
                  if (client) {
                    await notifyAssistanceBooking({
                      clientEmail: client.email,
                      clientName: client.name,
                      clientPhone: client.phone,
                      eventId: event.id,
                    });
                  }
                }
              }
            }
          }
        } else {
          const planKey = metadata.planKey;
          if (userId && typeof planKey === "string" && PLANS[planKey]) {
            await applyPlanGrant(userId, planKey, "checkout", event.id);
          }
        }
        break;
      }

      case "customer.subscription.updated": {
        const sub = event.data.object;
        const active =
          sub.status === "active" || sub.status === "trialing" || sub.status === "past_due";
        const priceId = sub.items.data[0]?.price?.id;
        const planKey = (priceId && PRICE_TO_PLAN[priceId]) || sub.metadata?.planKey;
        const userId = sub.metadata?.userId ?? (await resolveUserId(sub));
        if (active && userId && planKey && PLANS[planKey]) {
          // Only grant when the plan actually changed (renewals are handled
          // by invoice.payment_succeeded below).
          const [row] = await db
            .select({ plan: users.plan })
            .from(users)
            .where(eq(users.id, userId))
            .limit(1);
          if (row && row.plan !== planKey) {
            await applyPlanGrant(userId, planKey, "subscription_update", event.id);
          }
        }
        break;
      }

      case "customer.subscription.deleted": {
        const sub = event.data.object;
        const userId = sub.metadata?.userId ?? (await resolveUserId(sub));
        if (userId) {
          await db
            .update(users)
            .set({ plan: "free" })
            .where(eq(users.id, userId));
          await db.insert(creditLedger).values({
            userId,
            delta: 0,
            reason: "subscription_ended",
            metadata: { eventId: event.id, subscriptionId: sub.id },
          });
        }
        break;
      }

      case "invoice.payment_succeeded": {
        const invoice = event.data.object;
        // subscription_create already granted via checkout.session.completed.
        if (invoice.billing_reason !== "subscription_cycle") break;
        // Stripe v22: subscription reference + metadata snapshot live under
        // invoice.parent.subscription_details.
        const subDetails = invoice.parent?.subscription_details ?? null;
        const userId = subDetails?.metadata?.userId ?? undefined;
        const planKey = subDetails?.metadata?.planKey ?? undefined;
        if (userId && planKey && PLANS[planKey]) {
          await applyPlanGrant(userId, planKey, "invoice_cycle", event.id);
          break;
        }
        const subId = subDetails
          ? typeof subDetails.subscription === "string"
            ? subDetails.subscription
            : subDetails.subscription.id
          : undefined;
        if (!subId) break;
        const stripe = getStripe();
        const sub = await stripe.subscriptions.retrieve(subId);
        const resolvedPrice = sub.items.data[0]?.price?.id;
        const resolvedPlan = resolvedPrice
          ? PRICE_TO_PLAN[resolvedPrice]
          : undefined;
        const resolvedUser = sub.metadata?.userId ?? (await resolveUserId(sub));
        if (sub.status === "active" && resolvedUser && resolvedPlan) {
          await applyPlanGrant(resolvedUser, resolvedPlan, "invoice_cycle", event.id);
        }
        break;
      }
    }
  } catch (err) {
    // Release the claim so Stripe's retry reprocesses this event.
    await db.delete(stripeEvents).where(eq(stripeEvents.id, event.id));
    return NextResponse.json(
      { error: `Processing failed: ${(err as Error).message}` },
      { status: 500 },
    );
  }

  // Outside the claim-release path: a cache error must not release the event
  // claim and trigger a second grant on Stripe's retry.
  if (completedCheckout) revalidatePath("/settings");

  return NextResponse.json({ received: true });
}
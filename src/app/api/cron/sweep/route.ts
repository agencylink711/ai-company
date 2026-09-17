import { NextResponse } from "next/server";
import { sweepAndExecute } from "@/lib/run-executor";

/**
 * Cron entry point for hosting without Inngest (e.g. Vercel Cron, Pro plan
 * schedules). Gated by a shared secret: Vercel automatically sends
 * `Authorization: Bearer $CRON_SECRET` when the CRON_SECRET env var is set.
 */
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) {
    return NextResponse.json({ error: "CRON_SECRET not configured" }, { status: 503 });
  }
  const auth = req.headers.get("authorization");
  if (auth !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const result = await sweepAndExecute();
    return NextResponse.json(result);
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Sweep failed" },
      { status: 500 },
    );
  }
}

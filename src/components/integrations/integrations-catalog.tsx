"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { Check, Loader2, Plug, Plus, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CONNECTOR_CATALOG, type ConnectorDef } from "@/lib/connectors";
import {
  completeConnect,
  disconnect,
  getConnectorStates,
  startConnect,
  type ConnectorState,
} from "@/app/[locale]/(dashboard)/org/[slug]/integrations/actions";

const CATEGORY_ORDER = [
  "Communication",
  "Productivity",
  "Social",
  "Marketing",
  "Business",
  "Dev",
] as const;

function colorFor(slug: string): string {
  const palette = [
    "bg-red-100 text-red-700",
    "bg-green-100 text-green-700",
    "bg-blue-100 text-blue-700",
    "bg-amber-100 text-amber-700",
    "bg-purple-100 text-purple-700",
    "bg-teal-100 text-teal-700",
  ];
  let hash = 0;
  for (const ch of slug) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  return palette[hash % palette.length];
}

export function IntegrationsCatalog({
  configured,
  orgId,
  orgPath,
}: {
  configured: boolean;
  orgId: string;
  orgPath: string;
}) {
  const t = useTranslations("integrations");
  const router = useRouter();
  const searchParams = useSearchParams();
  const connectedSlug = searchParams.get("connected");

  const [states, setStates] = useState<Record<string, ConnectorState>>({});
  const [connecting, setConnecting] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function refresh() {
    startTransition(async () => {
      const rows = await getConnectorStates(orgId);
      setStates(Object.fromEntries(rows.map((r) => [r.slug, r])));
    });
  }

  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orgId]);

  useEffect(() => {
    if (!connectedSlug) return;
    completeConnect(orgId, connectedSlug)
      .then((res) => {
        if (res.ok) {
          refresh();
          router.replace(orgPath);
        } else {
          setError(t("finishAuthorization", { connector: connectedSlug }));
        }
      })
      .catch(() =>
        setError(t("verifyFailed", { connector: connectedSlug })),
      );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [connectedSlug, orgId, orgPath]);

  async function handleConnect(def: ConnectorDef) {
    setError(null);
    setConnecting(def.slug);
    try {
      const { redirectUrl } = await startConnect(orgId, def.slug);
      window.location.assign(redirectUrl);
    } catch (e) {
      setError(e instanceof Error ? e.message : t("startFailed"));
      setConnecting(null);
    }
  }

  async function handleDisconnect(slug: string) {
    setError(null);
    try {
      await disconnect(orgId, slug);
      refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : t("disconnectFailed"));
    }
  }

  const connectedCount = Object.values(states).filter((s) => s.status === "connected").length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {configured
            ? t("countActive", {
                connected: connectedCount,
                total: CONNECTOR_CATALOG.length,
              })
            : t("notConfigured")}
        </p>
        <Button variant="outline" size="sm" onClick={refresh} disabled={isPending}>
          <RefreshCw className={"size-4 " + (isPending ? "animate-spin" : "")} />
          {t("refresh")}
        </Button>
      </div>

      {error && (
        <div className="rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
          {error}
        </div>
      )}

      {connecting && (
        <div className="flex items-center gap-2 rounded-md border bg-muted/50 p-3 text-sm">
          <Loader2 className="size-4 animate-spin" />
          {t("redirecting", { connector: connecting })}
        </div>
      )}

      {CATEGORY_ORDER.map((category) => {
        const connectors = CONNECTOR_CATALOG.filter((c) => c.category === category);
        if (connectors.length === 0) return null;
        return (
          <section key={category} className="space-y-3">
            <h2 className="text-sm font-medium text-muted-foreground">
              {t(`category.${category.toLowerCase()}`)}
            </h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {connectors.map((def) => {
                const state = states[def.slug];
                const connected = state?.status === "connected";
                return (
                  <div
                    key={def.slug}
                    className="flex flex-col gap-3 rounded-lg border bg-card p-4"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-3">
                        <span
                          className={
                            "flex size-9 items-center justify-center rounded-md text-xs font-bold uppercase " +
                            colorFor(def.slug)
                          }
                        >
                          {def.name.slice(0, 2)}
                        </span>
                        <span className="font-medium">{def.name}</span>
                      </div>
                      {connected && (
                        <Badge className="bg-primary/10 text-primary hover:bg-primary/10">
                          <Check className="size-3" /> {t("active")}
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {t(`connectors.${def.slug}`)}
                    </p>
                    <div className="mt-auto">
                      {def.slug === "browserbase" ? (
                        connected ? (
                          <p className="text-muted-foreground text-xs">{t("serverManagedActive")}</p>
                        ) : (
                          <p className="text-xs text-amber-600">{t("serverManagedMissing")}</p>
                        )
                      ) : connected ? (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDisconnect(def.slug)}
                        >
                          {t("disconnect")}
                        </Button>
                      ) : (
                        <Button
                          size="sm"
                          onClick={() => handleConnect(def)}
                          disabled={!configured || connecting !== null}
                        >
                          <Plus className="size-4" />
                          {t("connect")}
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}

      {!configured && (
        <div className="flex items-start gap-2 rounded-md border bg-muted/50 p-4 text-sm text-muted-foreground">
          <Plug className="mt-0.5 size-4" />
          <p>
            {t.rich("getApiKey", {
              link: (chunks) => (
                <a
                  href="https://dashboard.composio.dev"
                  target="_blank"
                  rel="noreferrer"
                  className="underline"
                >
                  {chunks}
                </a>
              ),
              code: (chunks) => <code>{chunks}</code>,
            })}
          </p>
        </div>
      )}
    </div>
  );
}

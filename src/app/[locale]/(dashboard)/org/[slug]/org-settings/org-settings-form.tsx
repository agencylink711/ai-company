"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { updateOrgSettings } from "./actions";

export function OrgSettingsForm({
  slug,
  initialName,
  type,
  agentCount,
  templateName,
  createdAt,
}: {
  slug: string;
  initialName: string;
  type: string | null;
  agentCount: number;
  templateName: string | null;
  createdAt: string;
}) {
  const router = useRouter();
  const [name, setName] = useState(initialName);
  const [message, setMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function save() {
    setMessage(null);
    startTransition(async () => {
      const res = await updateOrgSettings(slug, { name });
      if (res.ok) {
        setMessage("Saved.");
        router.refresh();
      } else {
        setMessage("Name must be 1–255 characters.");
      }
    });
  }

  return (
    <div className="max-w-2xl space-y-4">
      <div className="rounded-lg border p-5">
        <label className="text-sm font-medium" htmlFor="org-name">
          Organisation name
        </label>
        <div className="mt-2 flex gap-2">
          <Input
            id="org-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={255}
          />
          <Button onClick={save} disabled={isPending || name.trim() === initialName}>
            {isPending ? "Saving…" : "Save"}
          </Button>
        </div>
        {message && <p className="text-muted-foreground mt-2 text-xs">{message}</p>}
      </div>

      <div className="rounded-lg border p-5 text-sm">
        <p className="mb-3 font-medium">Details</p>
        <dl className="grid grid-cols-2 gap-3">
          <div>
            <dt className="text-muted-foreground">Slug</dt>
            <dd className="font-mono">{slug}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Type</dt>
            <dd>{type ?? "—"}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Template</dt>
            <dd>{templateName ?? "Custom"}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Active assistants</dt>
            <dd>{agentCount > 0 ? "yes" : "no"}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Created</dt>
            <dd>{new Date(createdAt).toLocaleDateString("en-GB")}</dd>
          </div>
        </dl>
        <p className="text-muted-foreground mt-4 text-xs">
          Integrations, agents and runs are managed from their own sections in
          the sidebar — they belong to this organisation.
        </p>
      </div>
    </div>
  );
}
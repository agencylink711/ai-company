"use client";

import { useState, useTransition } from "react";
import { FolderPlus } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { addDepartment } from "@/app/[locale]/(dashboard)/agents/actions";

export function CreateDepartmentForm({ orgSlug }: { orgSlug: string }) {
  const t = useTranslations("agents");
  const [name, setName] = useState("");
  const [pending, startTransition] = useTransition();

  function submit() {
    const trimmed = name.trim();
    if (!trimmed || pending) return;
    startTransition(async () => {
      try {
        await addDepartment(orgSlug, trimmed);
        setName("");
      } catch (e) {
        toast.error(e instanceof Error ? e.message : t("failedToCreate"));
      }
    });
  }

  return (
    <div className="flex items-center gap-2 rounded-lg border border-dashed p-3">
      <FolderPlus className="text-muted-foreground size-4" />
      <Input
        value={name}
        placeholder={t("newDepartmentPlaceholder")}
        className="h-8 max-w-xs"
        onChange={(e) => setName(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && submit()}
      />
      <Button size="sm" variant="outline" onClick={submit} disabled={pending || !name.trim()}>
        {pending ? t("creating") : t("createDepartment")}
      </Button>
    </div>
  );
}

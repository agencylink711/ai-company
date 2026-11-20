"use client";

import Link from "next/link";
import { useTransition } from "react";
import { Pencil, Pin, PinOff, Plus } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { setDepartmentPin } from "@/app/[locale]/(dashboard)/agents/actions";

const MAX_PIN = 5;

export function DepartmentSectionHeader({
  orgSlug,
  name,
  pinnedRank,
  agentCount,
  unassigned = false,
  onOpenGoals,
}: {
  orgSlug: string;
  name: string;
  pinnedRank: number | null;
  agentCount: number;
  unassigned?: boolean;
  onOpenGoals?: () => void;
}) {
  const t = useTranslations("agents");
  const [pending, startTransition] = useTransition();

  function pin(rank: number | null) {
    startTransition(async () => {
      try {
        await setDepartmentPin(orgSlug, name, rank);
      } catch (e) {
        toast.error(e instanceof Error ? e.message : t("failedToUpdate"));
      }
    });
  }

  return (
    <div className="mb-3 flex items-center gap-2">
      <h2 className="text-muted-foreground text-xs font-medium uppercase tracking-wide">
        {unassigned ? t("unassigned") : name}
      </h2>
      {pinnedRank !== null && (
        <span className="inline-flex items-center gap-0.5 rounded bg-primary/10 px-1.5 py-0.5 text-[10px] font-medium text-primary">
          <Pin className="size-3" /> {pinnedRank}
        </span>
      )}
      <span className="text-muted-foreground text-xs">· {agentCount}</span>
      {onOpenGoals && (
        <button
          type="button"
          className="text-primary inline-flex items-center gap-1 text-xs hover:underline"
          onClick={onOpenGoals}
        >
          <Pencil className="size-3" /> Goals
        </button>
      )}
      {!unassigned && (
        <Link
          href={`/agents/create?org=${orgSlug}&department=${encodeURIComponent(name)}`}
          className="text-primary inline-flex items-center gap-1 text-xs hover:underline"
        >
          <Plus className="size-3" /> {t("createAgent")}
        </Link>
      )}
      {!unassigned && (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon-sm" disabled={pending} className="size-6">
              <Pin className="size-3.5" />
              <span className="sr-only">{t("pinOptions")}</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start">
            <DropdownMenuSub>
              <DropdownMenuSubTrigger>
                <Pin className="mr-2 size-4" /> {t("pinToPosition")}
              </DropdownMenuSubTrigger>
              <DropdownMenuSubContent>
                {Array.from({ length: MAX_PIN }, (_, i) => i + 1).map((rank) => (
                  <DropdownMenuItem key={rank} onSelect={() => pin(rank)}>
                    {t("pinPosition", { position: rank })}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuSubContent>
            </DropdownMenuSub>
            {pinnedRank !== null && (
              <DropdownMenuItem onSelect={() => pin(null)}>
                <PinOff className="size-4" /> {t("unpin")}
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </div>
  );
}

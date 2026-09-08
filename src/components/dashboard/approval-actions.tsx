"use client";

import { useTransition } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { decideApproval } from "@/app/[locale]/(dashboard)/dashboard/actions";

export function ApprovalActions({ approvalId }: { approvalId: string }) {
  const [pending, startTransition] = useTransition();
  const t = useTranslations("common");

  return (
    <div className="mt-2 flex gap-2">
      <Button
        size="sm"
        disabled={pending}
        onClick={() =>
          startTransition(() => decideApproval(approvalId, "approved"))
        }
      >
        {t("approve")}
      </Button>
      <Button
        size="sm"
        variant="outline"
        disabled={pending}
        onClick={() =>
          startTransition(() => decideApproval(approvalId, "rejected"))
        }
      >
        {t("reject")}
      </Button>
    </div>
  );
}

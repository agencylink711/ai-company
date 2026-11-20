"use client";

import { useState } from "react";
import { Pencil } from "lucide-react";
import { GoalPanel, type GoalRow } from "@/components/goals/goal-panel";
import { Button } from "@/components/ui/button";

export function CompanyView({
  orgSlug,
  name,
  longTermGoal,
  standingObjectives,
  goals,
}: {
  orgSlug: string;
  name: string;
  longTermGoal: string;
  standingObjectives: string[];
  goals: GoalRow[];
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <div className="rounded-lg border p-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-wide text-muted-foreground">Company goals</p>
            <h2 className="mt-1 text-xl font-semibold">{name}</h2>
          </div>
          <Button type="button" variant="outline" onClick={() => setOpen(true)}>
            <Pencil className="mr-1 size-3" /> Edit goals
          </Button>
        </div>
        <p className="mt-4 whitespace-pre-wrap text-sm">
          {longTermGoal || "No long-term goal written yet."}
        </p>
        {standingObjectives.length > 0 && (
          <ul className="mt-3 list-disc space-y-1 pl-5 text-sm">
            {standingObjectives.map((o, i) => <li key={i}>{o}</li>)}
          </ul>
        )}
      </div>

      {open && (
        <GoalPanel
          orgSlug={orgSlug}
          title={name}
          subtitle="Company goals"
          scope={{ level: "company" }}
          longTermGoal={longTermGoal}
          standingObjectives={standingObjectives}
          goals={goals}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
}

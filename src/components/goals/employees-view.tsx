"use client";

import { useState } from "react";
import { AgentCard } from "@/components/agents/agent-card";
import { DepartmentSectionHeader } from "@/components/agents/department-section-header";
import { GoalPanel, type GoalRow } from "@/components/goals/goal-panel";
import type { AgentConfig, Department } from "@/db/schema";

type Section = { department: Department; members: AgentConfig[] };
type Extra = { name: string; members: AgentConfig[]; department?: Department };

type Selection =
  | { kind: "department"; department: Department; name: string }
  | { kind: "employee"; employee: AgentConfig };

export function EmployeesView({
  orgSlug,
  sections,
  extras,
  goalsByEmployee,
  goalsByDepartment,
}: {
  orgSlug: string;
  sections: Section[];
  extras: Extra[];
  goalsByEmployee: Record<string, GoalRow[]>;
  goalsByDepartment: Record<string, GoalRow[]>;
}) {
  const [selection, setSelection] = useState<Selection | null>(null);

  return (
    <>
      <div className="space-y-8">
        {sections.map(({ department, members }) => (
          <section key={department.id}>
            <DepartmentSectionHeader
              orgSlug={orgSlug}
              name={department.name}
              pinnedRank={department.pinnedRank}
              agentCount={members.length}
              onOpenGoals={() => setSelection({ kind: "department", department, name: department.name })}
            />
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {members.map((agent) => (
                <AgentCard
                  key={agent.id}
                  agent={agent}
                  orgSlug={orgSlug}
                  canHaveSubagents
                  onOpenGoals={() => setSelection({ kind: "employee", employee: agent })}
                />
              ))}
            </div>
          </section>
        ))}
        {extras.map((extra) => (
          <section key={extra.department?.id ?? extra.name ?? "unassigned"}>
            <DepartmentSectionHeader
              orgSlug={orgSlug}
              name={extra.name}
              pinnedRank={extra.department?.pinnedRank ?? null}
              agentCount={extra.members.length}
              unassigned={!extra.name}
              onOpenGoals={
                extra.department
                  ? () => setSelection({ kind: "department", department: extra.department!, name: extra.name })
                  : undefined
              }
            />
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {extra.members.map((agent) => (
                <AgentCard
                  key={agent.id}
                  agent={agent}
                  orgSlug={orgSlug}
                  canHaveSubagents
                  onOpenGoals={() => setSelection({ kind: "employee", employee: agent })}
                />
              ))}
            </div>
          </section>
        ))}
      </div>

      {selection?.kind === "department" && (
        <GoalPanel
          orgSlug={orgSlug}
          title={selection.name}
          subtitle="Department goals"
          scope={{ level: "department", departmentId: selection.department.id }}
          longTermGoal={selection.department.longTermGoal ?? ""}
          standingObjectives={selection.department.standingObjectives ?? []}
          goals={goalsByDepartment[selection.department.id] ?? []}
          onClose={() => setSelection(null)}
        />
      )}
      {selection?.kind === "employee" && (
        <GoalPanel
          orgSlug={orgSlug}
          title={selection.employee.name}
          subtitle={`${selection.employee.role ?? "Assistant"} · ${selection.employee.department ?? ""}`}
          scope={{ level: "employee", employeeId: selection.employee.id }}
          longTermGoal={selection.employee.longTermGoal ?? ""}
          standingObjectives={selection.employee.standingObjectives ?? []}
          goals={goalsByEmployee[selection.employee.id] ?? []}
          employee={{
            agentId: selection.employee.agentId,
            orgId: selection.employee.orgId,
            name: selection.employee.name,
            description: selection.employee.description ?? "",
            role: selection.employee.role ?? "",
            skills: selection.employee.skills ?? [],
            tools: selection.employee.tools ?? [],
            schedule: selection.employee.schedule,
            objective: selection.employee.objective ?? "",
            instructions: selection.employee.instructions ?? "",
            outputFormat: selection.employee.outputFormat ?? "",
            status: selection.employee.status,
          }}
          onClose={() => setSelection(null)}
        />
      )}
    </>
  );
}

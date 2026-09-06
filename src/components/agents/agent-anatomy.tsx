import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { AgentConfigDraft } from "@/lib/agent-schema";

export function AgentAnatomy({ draft }: { draft: AgentConfigDraft }) {
  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">{draft.name}</CardTitle>
          <p className="text-muted-foreground text-sm">{draft.description}</p>
          <div className="flex flex-wrap gap-1.5 pt-1">
            {draft.role && <Badge variant="outline">{draft.role}</Badge>}
            {draft.department && <Badge variant="outline">{draft.department}</Badge>}
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <section>
            <h4 className="text-muted-foreground text-xs font-medium uppercase tracking-wide">
              Objective
            </h4>
            <p className="mt-1 text-sm">{draft.objective}</p>
          </section>

          <section>
            <h4 className="text-muted-foreground text-xs font-medium uppercase tracking-wide">
              Instructions
            </h4>
            <p className="mt-1 whitespace-pre-wrap text-sm">{draft.instructions}</p>
          </section>

          <section>
            <h4 className="text-muted-foreground text-xs font-medium uppercase tracking-wide">
              Skills
            </h4>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {draft.skills.map((s) => (
                <Badge key={s} variant="secondary">
                  {s}
                </Badge>
              ))}
            </div>
          </section>

          <section>
            <h4 className="text-muted-foreground text-xs font-medium uppercase tracking-wide">
              Tools
            </h4>
            {draft.tools.length === 0 ? (
              <p className="text-muted-foreground mt-1 text-sm">No tools suggested.</p>
            ) : (
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {draft.tools.map((t) => (
                  <Badge key={t} variant="outline">
                    {t}
                  </Badge>
                ))}
              </div>
            )}
          </section>

          <section>
            <h4 className="text-muted-foreground text-xs font-medium uppercase tracking-wide">
              Schedule
            </h4>
            {draft.schedule ? (
              <p className="mt-1 text-sm">
                {draft.schedule.type} — {draft.schedule.frequency}
                {draft.schedule.time ? ` at ${draft.schedule.time}` : ""}
              </p>
            ) : (
              <p className="text-muted-foreground mt-1 text-sm">No schedule.</p>
            )}
          </section>

          <section>
            <h4 className="text-muted-foreground text-xs font-medium uppercase tracking-wide">
              Output format
            </h4>
            <p className="mt-1 text-sm">{draft.outputFormat}</p>
          </section>
        </CardContent>
      </Card>
    </div>
  );
}

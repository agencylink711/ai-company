import { useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { AgentConfigDraft } from "@/lib/agent-schema";

export function AgentAnatomy({ draft }: { draft: AgentConfigDraft }) {
  const t = useTranslations("agents");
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
              {t("fieldObjective")}
            </h4>
            <p className="mt-1 text-sm">{draft.objective}</p>
          </section>

          <section>
            <h4 className="text-muted-foreground text-xs font-medium uppercase tracking-wide">
              {t("fieldInstructions")}
            </h4>
            <p className="mt-1 whitespace-pre-wrap text-sm">{draft.instructions}</p>
          </section>

          <section>
            <h4 className="text-muted-foreground text-xs font-medium uppercase tracking-wide">
              {t("fieldSkills")}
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
              {t("fieldTools")}
            </h4>
            {draft.tools.length === 0 ? (
              <p className="text-muted-foreground mt-1 text-sm">{t("noTools")}</p>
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
              {t("fieldSchedule")}
            </h4>
            {draft.schedule ? (
              <p className="mt-1 text-sm">
                {t("scheduleInfo", {
                  type: draft.schedule.type,
                  frequency: draft.schedule.frequency,
                })}
                {draft.schedule.time
                  ? ` ${t("scheduleAt", { time: draft.schedule.time })}`
                  : ""}
              </p>
            ) : (
              <p className="text-muted-foreground mt-1 text-sm">{t("noSchedule")}</p>
            )}
          </section>

          <section>
            <h4 className="text-muted-foreground text-xs font-medium uppercase tracking-wide">
              {t("fieldOutputFormat")}
            </h4>
            <p className="mt-1 text-sm">{draft.outputFormat}</p>
          </section>
        </CardContent>
      </Card>
    </div>
  );
}

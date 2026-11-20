import { config } from "dotenv";
config({ path: ".env.local" });

import fs from "node:fs";
import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import { and, eq } from "drizzle-orm";
import {
  agentConfigs,
  departments,
  orgs,
  shortTermGoals,
} from "../src/db/schema";

const db = drizzle(postgres(process.env.DATABASE_URL!, { max: 1, prepare: false }));

type Section = {
  mode: "company" | "department" | "employee";
  name: string;
  lines: string[];
};

function parseDraft(path: string): Section[] {
  const raw = fs.readFileSync(path, "utf8").split(/\r?\n/);
  const sections: Section[] = [];
  let mode: "company" | "departments" | "employees" | null = null;
  let current: Section | null = null;

  for (const line of raw) {
    if (/^##\s/.test(line)) {
      if (/company/i.test(line)) mode = "company";
      else if (/departments/i.test(line)) mode = "departments";
      else if (/employees/i.test(line)) mode = "employees";
      else mode = null;
      current = mode === "company" ? { mode: "company", name: "RunKilo", lines: [] } : null;
      if (current) sections.push(current);
      continue;
    }
    if (/^###\s/.test(line)) {
      const name = line.replace(/^###\s+/, "").split("—")[0].trim();
      const sectionMode = mode === "employees" ? "employee" : "department";
      current = { mode: sectionMode, name, lines: [] };
      sections.push(current);
      continue;
    }
    if (current) current.lines.push(line);
  }
  return sections.filter((s) => s.lines.some((l) => l.includes("Long-term statement")));
}

function afterMarker(lines: string[], marker: string): string {
  const idx = lines.findIndex((l) => l.includes(`**${marker}**`));
  if (idx === -1) return "";
  const own = lines[idx].split(/\*\*[^*]+\*\*/).pop()?.trim() ?? "";
  const inline = own.includes("—") ? own.split("—").slice(1).join("—").trim() : "";
  if (inline) return inline;
  for (const next of lines.slice(idx + 1)) {
    const t = next.trim();
    if (!t || t.startsWith("**") || /^\d+\./.test(t)) continue;
    return t.replace(/^[-*]\s+/, "").trim();
  }
  return "";
}

function listItems(lines: string[], marker: string): string[] {
  const idx = lines.findIndex((l) => l.includes(`**${marker}**`));
  if (idx === -1) return [];
  const own = lines[idx].split(/\*\*[^*]+\*\*/).pop()?.trim() ?? "";
  const inline = own.includes("—") ? own.split("—").slice(1).join("—").trim() : "";
  if (inline) {
    return inline
      .split(/;\s*/)
      .map((s) => s.replace(/\.$/, "").trim())
      .filter(Boolean);
  }
  const items: string[] = [];
  for (const next of lines.slice(idx + 1)) {
    const t = next.trim();
    if (t.startsWith("**")) break;
    if (/^[-*]\s+/.test(t)) items.push(t.replace(/^[-*]\s+/, "").replace(/\.$/, "").trim());
    if (/^\d+\.\s+/.test(t)) items.push(t.replace(/^\d+\.\s+/, "").trim());
  }
  return items;
}

function shortTermGoalsFrom(lines: string[]): { text: string; dueDate: string | null }[] {
  const idx = lines.findIndex((l) => l.includes("**Short-term goals**"));
  if (idx === -1) return [];
  const own = lines[idx].split(/\*\*[^*]+\*\*/).pop()?.trim() ?? "";
  const inline = own.includes("—") ? own.split("—").slice(1).join("—").trim() : "";
  const rawItems = inline
    ? inline.split(/;\s*/)
    : lines
        .slice(idx + 1)
        .filter((l) => /^\d+\.\s+/.test(l.trim()))
        .map((l) => l.trim().replace(/^\d+\.\s+/, ""));

  return rawItems.map((item) => {
    let dueDate: string | null = null;
    let text = item;
    const paren = text.match(/\((20\d{2}-\d{2}-\d{2})\)/);
    if (paren) {
      dueDate = paren[1];
      text = text.replace(paren[0], "");
    }
    const due = text.match(/\.\s*Due\s+(20\d{2}-\d{2}-\d{2})\.?$/);
    if (due) {
      dueDate = due[1];
      text = text.replace(due[0], ".");
    }
    return { text: text.replace(/\s+/g, " ").trim(), dueDate };
  }).filter((g) => g.text.length > 0);
}

async function main() {
  const sections = parseDraft("company/org-design/goals-draft.md");
  console.log("sections parsed:", sections.length);

  const [org] = await db.select().from(orgs).where(eq(orgs.slug, "runkilo")).limit(1);
  if (!org) throw new Error("runkilo org not found");

  for (const section of sections) {
    const longTermGoal = afterMarker(section.lines, "Long-term statement").replace(/^—\s*/, "");
    const standingObjectives = listItems(section.lines, "Standing objectives");
    const goals = shortTermGoalsFrom(section.lines);

    let target: { orgId: string; departmentId: string | null; employeeId: string | null };
    if (section.mode === "company") {
      await db.update(orgs).set({ longTermGoal, standingObjectives }).where(eq(orgs.id, org.id));
      target = { orgId: org.id, departmentId: null, employeeId: null };
    } else if (section.mode === "department") {
      const [dept] = await db
        .select()
        .from(departments)
        .where(and(eq(departments.orgId, org.id), eq(departments.name, section.name)))
        .limit(1);
      if (!dept) throw new Error(`department missing: ${section.name}`);
      await db.update(departments).set({ longTermGoal, standingObjectives }).where(eq(departments.id, dept.id));
      target = { orgId: org.id, departmentId: dept.id, employeeId: null };
    } else {
      const [employee] = await db
        .select()
        .from(agentConfigs)
        .where(and(eq(agentConfigs.orgId, org.id), eq(agentConfigs.name, section.name)))
        .limit(1);
      if (!employee) throw new Error(`employee missing: ${section.name}`);
      await db.update(agentConfigs).set({ longTermGoal, standingObjectives }).where(eq(agentConfigs.id, employee.id));
      target = { orgId: org.id, departmentId: null, employeeId: employee.id };
    }

    const existing = await db
      .select({ id: shortTermGoals.id })
      .from(shortTermGoals)
      .where(
        and(
          eq(shortTermGoals.orgId, target.orgId),
          ...(target.departmentId
            ? [eq(shortTermGoals.departmentId, target.departmentId)]
            : []),
          ...(target.employeeId
            ? [eq(shortTermGoals.employeeId, target.employeeId)]
            : []),
        ),
      );
    if (existing.length === 0 && goals.length > 0) {
      await db.insert(shortTermGoals).values(
        goals.map((g, i) => ({
          ...target,
          text: g.text,
          dueDate: g.dueDate,
          position: i,
        })),
      );
    }
    console.log(section.mode, section.name, "goals:", goals.length, "objectives:", standingObjectives.length);
  }
}

main()
  .then(() => process.exit(0))
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });

import { CONNECTOR_CATALOG } from "@/lib/connectors";

/** Turn `GOOGLESHEETS_SEARCH_SPREADSHEETS` into plain language for humans. */
export function friendlyToolAction(slug: string): string {
  const upper = slug.toUpperCase();
  const connectors = [...CONNECTOR_CATALOG].sort(
    (a, b) => b.slug.length - a.slug.length,
  );

  for (const connector of connectors) {
    const prefix = connector.slug.toUpperCase().replace(/[^A-Z0-9]/g, "_");
    if (upper.startsWith(`${prefix}_`)) {
      const action = slug
        .slice(prefix.length + 1)
        .toLowerCase()
        .replace(/[_-]+/g, " ");
      return `${action || "use"} in ${connector.name}`;
    }
  }

  return `use ${slug.toLowerCase().replace(/[_-]+/g, " ")}`;
}

export function approvalSummary(employeeName: string, toolSlug: string): string {
  return `${employeeName} wants to ${friendlyToolAction(toolSlug)}`;
}

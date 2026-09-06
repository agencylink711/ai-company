import { TemplateGallery } from "@/components/onboarding/template-gallery";
import { getOrgTemplates } from "@/lib/templates-service";

export default async function TemplatesPage() {
  const templates = await getOrgTemplates();
  return (
    <main className="flex-1 p-8">
      <h1 className="text-2xl font-semibold">Pick your company type</h1>
      <p className="text-muted-foreground mt-1 mb-6">
        One click to start — the AI interview tailors the org chart to your business.
      </p>
      <TemplateGallery templates={templates} />
    </main>
  );
}

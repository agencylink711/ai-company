import { buildLlmsFullTxt, buildLlmsTxt } from "@/lib/llms-content";
import { getTranslations } from "next-intl/server";

export const revalidate = 86400;

async function getEnT() {
  return getTranslations({ locale: "en" });
}

export async function GET() {
  const t = await getEnT();
  return new Response(buildLlmsTxt(t), {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Cache-Control": "public, max-age=86400",
    },
  });
}

import { buildLlmsFullTxt } from "@/lib/llms-content";
import { getTranslations } from "next-intl/server";

export const revalidate = 86400;

export async function GET() {
  const t = await getTranslations({ locale: "en" });
  return new Response(buildLlmsFullTxt(t), {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Cache-Control": "public, max-age=86400",
    },
  });
}

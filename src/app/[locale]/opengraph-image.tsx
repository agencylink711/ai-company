import { ImageResponse } from "next/og";
import { getTranslations } from "next-intl/server";

export const alt = "RunKilo: AI Company Runner";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpenGraphImage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "meta" });
  const title = t("title").replace(/^RunKilo[:\s]*/, "");

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px",
          backgroundColor: "#FAF9F6",
          border: "1px solid #E8E4DD",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: 14,
              backgroundColor: "#17604A",
              color: "#FAF9F6",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 32,
              fontWeight: 700,
            }}
          >
            A
          </div>
          <div style={{ fontSize: 32, color: "#14161A", fontWeight: 600 }}>RunKilo</div>
        </div>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 24,
            maxWidth: 980,
          }}
        >
          <div style={{ fontSize: 68, lineHeight: 1.1, color: "#14161A", fontWeight: 700 }}>
            {title}
          </div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", color: "#17604A", fontSize: 28 }}>
          <div>AI Company Runner</div>
          <div>ai-company-three-pi.vercel.app</div>
        </div>
      </div>
    ),
    { ...size },
  );
}

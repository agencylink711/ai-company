import { ImageResponse } from "next/og";
import { getTranslations } from "next-intl/server";
import { SITE_URL } from "@/lib/site-url";

export const alt = "RunKilo: AI Company Runner";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const bracket = {
  width: 10,
  height: 40,
  borderColor: "#17604A",
  borderStyle: "solid",
  borderWidth: 0,
} as const;

export default async function OpenGraphImage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "meta" });
  const title = t("title").replace(/^RunKilo[:\s]*/, "");
  const domain = new URL(SITE_URL).host.replace(/^www\./, "");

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
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: 14,
              backgroundColor: "#14161A",
              color: "#FAF9F6",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 6,
            }}
          >
            <div style={{ ...bracket, borderLeftWidth: 5, borderTopWidth: 5, borderBottomWidth: 5 }} />
            <div style={{ fontSize: 30, fontWeight: 700, letterSpacing: "-0.02em" }}>RK</div>
            <div style={{ ...bracket, borderRightWidth: 5, borderTopWidth: 5, borderBottomWidth: 5 }} />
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
          <div>{domain}</div>
        </div>
      </div>
    ),
    { ...size },
  );
}

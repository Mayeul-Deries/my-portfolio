import { ImageResponse } from "next/og";
import { getDictionary, locales, type Locale } from "@/lib/i18n";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const generateStaticParams = () => locales.map((lang) => ({ lang }));

export default async function Image({ params }: { params: Promise<{ lang: Locale }> }) {
  const { lang } = await params;
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: 96,
          background: "#0a0a0a",
          color: "#fafafa",
        }}
      >
        <div style={{ fontSize: 88, fontWeight: 700 }}>Mayeul Deries</div>
        <div style={{ fontSize: 40, color: "#4ade80", marginTop: 16 }}>{getDictionary(lang).seo.jobTitle}</div>
        <div style={{ fontSize: 28, color: "#a3a3a3", marginTop: 48 }}>mayeulderies.fr</div>
      </div>
    ),
    size,
  );
}

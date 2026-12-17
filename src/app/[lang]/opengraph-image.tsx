import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { getDictionary, locales, type Locale } from "@/lib/i18n";

// Only the static locales exist; unknown first segments fall through to the branded 404.
export const dynamicParams = false;

export const alt = "Mayeul Deries";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const generateStaticParams = () => locales.map((lang) => ({ lang }));

// next/og knows neither CSS variables nor woff2: literal brand colors and a committed TTF (OFL license next to it).
const INK = "#16110e";
const PAPER = "#fcf9f6";
const MANDARINE = "#ff7f11";
const STONE = "#9c928a";

export default async function Image({ params }: { params: Promise<{ lang: Locale }> }) {
  const { lang } = await params;
  const bold = await readFile(join(process.cwd(), "src/assets/fonts/BricolageGrotesque-Bold.ttf"));
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 80,
          background: INK,
          color: PAPER,
          borderBottom: `16px solid ${MANDARINE}`,
        }}
      >
        {/* Monogram, dark-background variant (same geometry as public/brand/logo-mark-dark.svg). */}
        <svg width={128} height={128} viewBox="0 0 64 64">
          <rect width="64" height="64" rx="14" fill={MANDARINE} />
          <path
            d="M11.75 47.5V16.5L22.75 33L33.75 16.5H36.75A15.5 15.5 0 0 1 36.75 47.5H33.75V16.5"
            fill="none"
            stroke={INK}
            strokeWidth={7}
            strokeLinejoin="miter"
            strokeMiterlimit={2}
          />
        </svg>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 120, letterSpacing: -3 }}>Mayeul Deries</div>
          <div style={{ fontSize: 48, color: MANDARINE }}>{getDictionary(lang).seo.jobTitle}</div>
        </div>
        <div style={{ fontSize: 30, color: STONE }}>mayeulderies.fr</div>
      </div>
    ),
    { ...size, fonts: [{ name: "Bricolage Grotesque", data: bold, weight: 700, style: "normal" }] },
  );
}

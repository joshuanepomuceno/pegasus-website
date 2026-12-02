import { ImageResponse } from "next/og";
import { join } from "node:path";
import { readFile } from "node:fs/promises";
import { company } from "@/content/company";

export const alt = `${company.displayName} — ${company.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const iconData = await readFile(join(process.cwd(), "public/brand/pegasus-mark-on-dark.svg"), "base64");
const iconSrc = `data:image/svg+xml;base64,${iconData}`;

export default function OpengraphImage() {
  const [first, ...rest] = company.displayName.split(" ");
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
          background: "#1F2933",
          color: "#FFFFFF",
          fontFamily: "sans-serif",
          position: "relative",
        }}
      >
        {/* eslint-disable-next-line jsx-a11y/alt-text */}
        <img src={iconSrc} width={560} height={383} style={{ position: "absolute", right: 40, bottom: 40, opacity: 0.22 }} />
        <div style={{ display: "flex", alignItems: "center", gap: "24px" }}>
          {/* eslint-disable-next-line jsx-a11y/alt-text */}
          <img src={iconSrc} width={104} height={71} />
          <div style={{ width: 2, height: 56, background: "rgba(255,255,255,0.25)" }} />
          <div style={{ display: "flex", fontSize: 40 }}>
            <span style={{ fontWeight: 700 }}>{first}</span>
            <span style={{ marginLeft: 12 }}>{rest.join(" ")}</span>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", maxWidth: "760px" }}>
          <div style={{ fontSize: 22, letterSpacing: "0.14em", color: "#14B8A6", textTransform: "uppercase" }}>
            Philippine technology venture
          </div>
          <div style={{ fontSize: 76, fontWeight: 700, lineHeight: 1.05, marginTop: "20px" }}>{company.tagline}</div>
        </div>
      </div>
    ),
    size,
  );
}

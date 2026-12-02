import { ImageResponse } from "next/og";
import { company } from "@/content/company";

export const alt = `${company.displayName} — ${company.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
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
          background: "#142B49",
          color: "#FFFFFF",
          fontFamily: "sans-serif",
          position: "relative",
        }}
      >
        <svg width="520" height="420" viewBox="0 0 400 300" style={{ position: "absolute", right: 0, bottom: 0, opacity: 0.55 }}>
          <path d="M40 300 L200 60 L240 130 L130 300 Z" fill="#2563EB" />
          <path d="M150 300 L250 150 L290 215 L235 300 Z" fill="#93C5FD" />
        </svg>
        <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
          <svg width="64" height="64" viewBox="0 0 32 32">
            <rect width="32" height="32" rx="8" fill="#1C3A61" />
            <path d="M7 22 L16 8 L18.5 12 L12 22 Z" fill="#93C5FD" />
            <path d="M13.5 22 L19.5 12.5 L22 16.5 L18.5 22 Z" fill="#FFFFFF" />
            <path d="M20 22 L23 17.5 L25 22 Z" fill="#2563EB" />
          </svg>
          <div style={{ fontSize: 36, fontWeight: 600 }}>{company.displayName}</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", maxWidth: "760px" }}>
          <div style={{ fontSize: 22, letterSpacing: "0.14em", color: "#93C5FD", textTransform: "uppercase" }}>
            Philippine technology venture
          </div>
          <div style={{ fontSize: 76, fontWeight: 700, lineHeight: 1.05, marginTop: "20px" }}>{company.tagline}</div>
        </div>
      </div>
    ),
    size,
  );
}

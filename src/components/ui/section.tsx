import type { ReactNode } from "react";

type Tone = "white" | "surface" | "navy";

const tones: Record<Tone, string> = {
  white: "bg-white",
  surface: "bg-surface",
  navy: "on-dark bg-navy text-white",
};

export function Section({
  children,
  tone = "white",
  className = "",
  labelledBy,
  id,
}: {
  children: ReactNode;
  tone?: Tone;
  className?: string;
  labelledBy?: string;
  id?: string;
}) {
  return (
    <section id={id} aria-labelledby={labelledBy} className={`${tones[tone]} py-16 md:py-24 ${className}`}>
      <div className="container-page">{children}</div>
    </section>
  );
}

export function Eyebrow({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <p className={`text-xs font-semibold uppercase tracking-[0.14em] text-blue ${className}`}>{children}</p>
  );
}

export function SectionHeading({
  id,
  eyebrow,
  title,
  lead,
  align = "left",
  dark = false,
}: {
  id: string;
  eyebrow?: string;
  title: string;
  lead?: string;
  align?: "left" | "center";
  dark?: boolean;
}) {
  return (
    <div className={`max-w-2xl ${align === "center" ? "mx-auto text-center" : ""}`}>
      {eyebrow ? <Eyebrow className={dark ? "text-light-blue" : ""}>{eyebrow}</Eyebrow> : null}
      <h2 id={id} className={`mt-3 text-h2 font-semibold ${dark ? "text-white" : "text-ink"}`}>
        {title}
      </h2>
      {lead ? <p className={`mt-4 text-lead ${dark ? "text-slate-300" : "text-muted"}`}>{lead}</p> : null}
    </div>
  );
}

import type { ReactNode } from "react";

type Tone = "white" | "surface" | "charcoal";

const tones: Record<Tone, string> = {
  white: "bg-white",
  surface: "bg-surface",
  charcoal: "on-dark bg-charcoal text-white",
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

/**
 * Section heading. "split" puts the title on the left and the lead on the
 * right on wide screens, so the heading uses the full width.
 */
export function SectionHeading({
  id,
  title,
  lead,
  layout = "stack",
  dark = false,
  action,
}: {
  id: string;
  title: string;
  lead?: string;
  layout?: "stack" | "split";
  dark?: boolean;
  action?: ReactNode;
}) {
  const leadEl = lead ? <p className={`text-lead ${dark ? "text-slate-300" : "text-muted"}`}>{lead}</p> : null;
  const titleEl = (
    <h2 id={id} className={`text-h2 font-semibold text-balance ${dark ? "text-white" : "text-ink"}`}>
      {title}
    </h2>
  );
  if (layout === "split") {
    return (
      <div className="grid gap-5 lg:grid-cols-12 lg:items-start lg:gap-12">
        <div className="lg:col-span-6">{titleEl}</div>
        <div className="lg:col-span-6">
          {leadEl}
          {action ? <div className="mt-6">{action}</div> : null}
        </div>
      </div>
    );
  }
  return (
    <div className="max-w-2xl">
      {titleEl}
      {leadEl ? <div className="mt-4">{leadEl}</div> : null}
      {action ? <div className="mt-6">{action}</div> : null}
    </div>
  );
}

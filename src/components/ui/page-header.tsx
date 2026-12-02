import type { ReactNode } from "react";

/** Inner-page header: a full-width charcoal band with drafting-grid detail on the right. */
export function PageHeader({ title, lead, children }: { title: string; lead?: string; children?: ReactNode }) {
  return (
    <header className="on-dark relative overflow-hidden bg-charcoal text-white">
      <svg
        aria-hidden="true"
        focusable="false"
        className="motion-load pointer-events-none absolute inset-y-0 right-0 hidden h-full w-[38%] lg:block"
        preserveAspectRatio="xMaxYMid slice"
        viewBox="0 0 480 360"
      >
        <defs>
          <pattern id="ph-grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M40 0H0V40" fill="none" stroke="#14B8A6" strokeOpacity="0.14" />
          </pattern>
        </defs>
        <rect className="m-fade" width="480" height="360" fill="url(#ph-grid)" />
        <circle className="m-fade d2" cx="400" cy="360" r="220" fill="none" stroke="#14B8A6" strokeOpacity="0.35" strokeDasharray="4 6" />
        <path className="m-rise d1" d="M260 360 L410 150 L445 210 L345 360 Z" fill="#2C3A47" />
        <path className="m-rise d3" d="M360 360 L452 250 L480 300 L480 360 Z" fill="#0F766E" opacity="0.8" />
      </svg>
      <div className="container-page relative py-16 md:py-20">
        <div className="max-w-2xl lg:max-w-[56%]">
          <h1 className="text-h1 font-semibold text-balance">{title}</h1>
          {lead ? <p className="mt-5 text-lead text-slate-300">{lead}</p> : null}
          {children}
        </div>
      </div>
    </header>
  );
}

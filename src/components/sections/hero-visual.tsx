/**
 * Abstract geometric wing motif with two conceptual product panels.
 * These are illustrations, not screenshots, and are labelled as such.
 */
function Bar({ w, tone = "bg-slate-200" }: { w: string; tone?: string }) {
  return <span className={`block h-2 rounded-full ${tone}`} style={{ width: w }} />;
}

export function HeroVisual() {
  return (
    <figure className="relative mx-auto w-full max-w-[34rem]">
      <div className="relative aspect-[5/4] w-full">
        {/* Wing motif */}
        <svg viewBox="0 0 500 400" className="absolute inset-0 size-full" aria-hidden="true" focusable="false">
          <defs>
            <linearGradient id="wing-a" x1="0" y1="1" x2="1" y2="0">
              <stop offset="0" stopColor="#142B49" />
              <stop offset="1" stopColor="#1C3A61" />
            </linearGradient>
          </defs>
          <rect x="20" y="20" width="460" height="360" rx="28" fill="#F8FAFC" stroke="#E2E8F0" />
          <g opacity="0.95">
            <path d="M70 330 L250 60 L300 140 L170 330 Z" fill="url(#wing-a)" />
            <path d="M190 330 L310 150 L360 230 L290 330 Z" fill="#2563EB" />
            <path d="M310 330 L370 240 L410 330 Z" fill="#93C5FD" />
          </g>
          <g stroke="#E2E8F0" strokeWidth="1">
            <line x1="20" y1="330" x2="480" y2="330" />
          </g>
        </svg>

        {/* Panel 1 — sports community concept */}
        <div className="absolute left-0 top-[8%] w-[56%] rounded-xl border border-border bg-white p-4 shadow-md shadow-slate-900/5 sm:p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#0A7E45]">Open play queue</span>
            <span className="rounded-full bg-[#0A7E45]/10 px-2 py-0.5 text-[0.625rem] font-medium text-[#123126]">
              Concept
            </span>
          </div>
          <ul className="mt-3 grid gap-2.5" aria-hidden="true">
            {["70%", "55%", "62%"].map((w, i) => (
              <li key={i} className="flex items-center gap-2.5">
                <span className="grid size-6 shrink-0 place-items-center rounded-full bg-[#00A3E0]/15 text-[0.625rem] font-semibold text-[#123126]">
                  {i + 1}
                </span>
                <Bar w={w} />
              </li>
            ))}
          </ul>
        </div>

        {/* Panel 2 — HR operations concept */}
        <div className="absolute bottom-[10%] right-0 w-[58%] rounded-xl border border-border bg-white p-4 shadow-md shadow-slate-900/5 sm:p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-navy">Leave requests</span>
            <span className="rounded-full bg-navy/10 px-2 py-0.5 text-[0.625rem] font-medium text-navy">Concept</span>
          </div>
          <ul className="mt-3 grid gap-2.5" aria-hidden="true">
            {["60%", "48%"].map((w, i) => (
              <li key={i} className="flex items-center justify-between gap-3">
                <span className="flex flex-1 items-center gap-2.5">
                  <span className="size-6 shrink-0 rounded-md bg-slate-100" />
                  <Bar w={w} />
                </span>
                <span className="h-5 w-12 rounded-md bg-light-blue/40" />
              </li>
            ))}
          </ul>
        </div>
      </div>
      <figcaption className="mt-3 text-center text-xs text-muted">Illustrative product preview</figcaption>
    </figure>
  );
}

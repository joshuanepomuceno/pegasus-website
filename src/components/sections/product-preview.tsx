import type { Product } from "@/content/products";

/** Conceptual interface illustration — not a live screenshot. */
export function ProductPreview({ product }: { product: Product }) {
  const { primary, secondary } = product.accent;
  const rows = product.slug === "tarapickle"
    ? ["Court 1", "Court 2", "Court 3", "Court 4"]
    : ["Records", "Attendance", "Leave", "Reports"];
  const title = product.slug === "tarapickle" ? "Session overview" : "HR overview";

  return (
    <figure className="w-full max-w-md">
      <div className="overflow-hidden rounded-xl border border-white/15 bg-white shadow-xl shadow-black/20">
        <div className="flex items-center gap-1.5 border-b border-border px-4 py-3" aria-hidden="true">
          <span className="size-2.5 rounded-full bg-slate-200" />
          <span className="size-2.5 rounded-full bg-slate-200" />
          <span className="size-2.5 rounded-full bg-slate-200" />
        </div>
        <div className="p-5">
          <p className="text-sm font-semibold text-ink">{title}</p>
          <ul className="mt-4 grid gap-3" aria-hidden="true">
            {rows.map((row, i) => (
              <li key={row} className="flex items-center gap-3">
                <span className="w-20 shrink-0 text-xs text-muted">{row}</span>
                <span className="h-2.5 flex-1 rounded-full bg-slate-100">
                  <span
                    className="block h-full rounded-full"
                    style={{ width: `${[72, 48, 86, 35][i]}%`, backgroundColor: i % 2 ? secondary : primary }}
                  />
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-5 grid grid-cols-3 gap-3" aria-hidden="true">
            {[0, 1, 2].map((i) => (
              <span key={i} className="h-14 rounded-lg border border-border bg-surface" />
            ))}
          </div>
        </div>
      </div>
      <figcaption className="mt-3 text-center text-xs text-slate-300">Illustrative product preview</figcaption>
    </figure>
  );
}

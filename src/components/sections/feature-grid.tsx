import type { LucideIcon } from "lucide-react";

export type Feature = { title: string; body: string; icon?: LucideIcon };

/** Items as ruled rows: a fine top rule, title, then body. No boxes. */
export function FeatureGrid({
  items,
  columns = 2,
  dark = false,
}: {
  items: Feature[];
  columns?: 1 | 2 | 3;
  dark?: boolean;
}) {
  const cols = { 1: "", 2: "md:grid-cols-2", 3: "md:grid-cols-2 lg:grid-cols-3" }[columns];
  return (
    <ul className={`grid gap-x-10 ${cols}`}>
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <li key={item.title} className={`flex gap-4 border-t py-6 ${dark ? "border-white/15" : "border-border"}`}>
            {Icon ? (
              <Icon aria-hidden="true" className={`mt-1 size-5 shrink-0 ${dark ? "text-light-blue" : "text-blue"}`} />
            ) : null}
            <div>
              <h3 className={`text-lg font-semibold ${dark ? "text-white" : "text-ink"}`}>{item.title}</h3>
              <p className={`mt-1.5 leading-relaxed ${dark ? "text-slate-300" : "text-muted"}`}>{item.body}</p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

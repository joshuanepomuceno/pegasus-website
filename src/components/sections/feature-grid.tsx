import type { LucideIcon } from "lucide-react";

export type Feature = { title: string; body: string; icon?: LucideIcon };

export function FeatureGrid({
  items,
  columns = 4,
  numbered = false,
}: {
  items: Feature[];
  columns?: 2 | 3 | 4;
  numbered?: boolean;
}) {
  const cols = { 2: "md:grid-cols-2", 3: "md:grid-cols-2 lg:grid-cols-3", 4: "sm:grid-cols-2 lg:grid-cols-4" }[columns];
  const List = numbered ? "ol" : "ul";
  return (
    <List className={`grid gap-4 md:gap-6 ${cols}`}>
      {items.map((item, index) => {
        const Icon = item.icon;
        return (
          <li key={item.title} className="rounded-[var(--radius-card)] border border-border bg-white p-6">
            {Icon ? (
              <span className="grid size-10 place-items-center rounded-lg bg-blue/10 text-blue">
                <Icon aria-hidden="true" className="size-5" />
              </span>
            ) : numbered ? (
              <span className="font-mono text-sm font-medium text-blue">{String(index + 1).padStart(2, "0")}</span>
            ) : null}
            <h3 className="mt-4 text-lg font-semibold text-ink">{item.title}</h3>
            <p className="mt-2 leading-relaxed text-muted">{item.body}</p>
          </li>
        );
      })}
    </List>
  );
}

import type { ComponentType } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { businessProducts, ventures, type Product } from "@/content/products";
import { StatusBadge } from "@/components/ui/status-badge";
import { CourtPlan, LeaveCalendar, type Motion } from "./drawings";
import { ContentEditor, SalesLedger, TaskBoard } from "./product-drawings";
import type { DrawingProps } from "./drawing-types";

const drawings: Record<Product["slug"], ComponentType<DrawingProps>> = {
  tarapickle: CourtPlan,
  olympus: ContentEditor,
  ares: TaskBoard,
  hephaestus: LeaveCalendar,
  hermes: SalesLedger,
};

export function ProductDrawing({
  product,
  className = "",
  motion = "view",
}: {
  product: Product;
  className?: string;
  motion?: Motion;
}) {
  const Drawing = drawings[product.slug];
  return <Drawing className={className} motion={motion} />;
}

/**
 * A product as a full colour field with a drawing from its own world.
 * `wide` lays text and drawing side by side on large screens.
 */
export function ProductPanel({
  product,
  headingLevel = 3,
  wide = false,
}: {
  product: Product;
  headingLevel?: 2 | 3;
  wide?: boolean;
}) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  return (
    <article
      className={`on-dark group relative h-full overflow-hidden rounded-2xl p-6 text-white transition-[transform,box-shadow] duration-200 ease-out hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-900/15 motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:p-8 ${
        wide ? "grid gap-8 lg:grid-cols-2 lg:items-center lg:gap-12 lg:p-10" : "flex flex-col"
      }`}
      style={{ backgroundColor: product.accent.deep }}
    >
      <div className={wide ? "" : "flex flex-1 flex-col"}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm font-medium" style={{ color: product.accent.secondary }}>
            {product.category}
          </p>
          <StatusBadge status={product.status} dark />
        </div>
        <Heading className={`mt-6 font-semibold tracking-tight ${wide ? "text-4xl" : "text-3xl"}`}>
          <Link
            href={product.href}
            className="after:absolute after:inset-0 after:rounded-2xl after:content-[''] focus-visible:outline-none focus-visible:after:outline focus-visible:after:outline-3 focus-visible:after:outline-light-blue"
          >
            {product.name}
          </Link>
        </Heading>
        <p className="mt-1 text-lg font-medium text-slate-200">{product.tagline}</p>
        <p className="mt-3 max-w-md leading-relaxed text-slate-300">{product.summary}</p>
        {wide ? (
          <p className="mt-8 inline-flex items-center gap-2 font-semibold" aria-hidden="true">
            {product.cardCta}
            <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transition-none" />
          </p>
        ) : null}
      </div>
      <div className={wide ? "" : "mt-8 flex flex-1 items-end"}>
        <ProductDrawing product={product} className="w-full" />
      </div>
      {wide ? null : (
        <p className="mt-6 inline-flex items-center gap-2 font-semibold" aria-hidden="true">
          {product.cardCta}
          <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transition-none" />
        </p>
      )}
    </article>
  );
}

/** Business products (the core focus) in pairs, then TaraPickle as a separate venture. */
export function ProductPortfolio({ headingLevel = 3 }: { headingLevel?: 2 | 3 }) {
  return (
    <div>
      <ul className="grid gap-6 md:grid-cols-2">
        {businessProducts.map((product) => (
          <li key={product.slug}>
            <ProductPanel product={product} headingLevel={headingLevel} />
          </li>
        ))}
      </ul>
      <p className="mt-14 border-t border-border pt-6 text-sm font-semibold text-muted">
        Also from Pegasus: our sports venture
      </p>
      <ul className="mt-6 grid gap-6">
        {ventures.map((product) => (
          <li key={product.slug}>
            <ProductPanel product={product} headingLevel={headingLevel} wide />
          </li>
        ))}
      </ul>
    </div>
  );
}

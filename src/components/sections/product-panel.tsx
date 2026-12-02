import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Product } from "@/content/products";
import { StatusBadge } from "@/components/ui/status-badge";
import { CourtPlan, LeaveCalendar, type Motion } from "./drawings";

export function ProductDrawing({
  product,
  className = "",
  motion = "view",
}: {
  product: Product;
  className?: string;
  motion?: Motion;
}) {
  return product.slug === "tarapickle" ? (
    <CourtPlan className={className} motion={motion} />
  ) : (
    <LeaveCalendar className={className} motion={motion} />
  );
}

/** A product as a full colour field with a drawing from its own world. */
export function ProductPanel({ product, headingLevel = 3 }: { product: Product; headingLevel?: 2 | 3 }) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  return (
    <article
      className="on-dark group relative flex h-full flex-col overflow-hidden rounded-2xl p-6 text-white transition-[transform,box-shadow] duration-200 ease-out hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-900/15 motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:p-8"
      style={{ backgroundColor: product.accent.deep }}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-medium" style={{ color: product.accent.secondary }}>
          {product.category}
        </p>
        <StatusBadge status={product.status} dark />
      </div>
      <Heading className="mt-6 text-3xl font-semibold tracking-tight">
        <Link
          href={product.href}
          className="after:absolute after:inset-0 after:rounded-2xl after:content-[''] focus-visible:outline-none focus-visible:after:outline focus-visible:after:outline-3 focus-visible:after:outline-light-blue"
        >
          {product.name}
        </Link>
      </Heading>
      <p className="mt-1 text-lg font-medium text-slate-200">{product.tagline}</p>
      <p className="mt-3 max-w-md leading-relaxed text-slate-300">{product.summary}</p>
      <div className="mt-8 flex flex-1 items-end">
        <ProductDrawing product={product} className="w-full" />
      </div>
      <p className="mt-6 inline-flex items-center gap-2 font-semibold" aria-hidden="true">
        {product.cardCta}
        <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transition-none" />
      </p>
    </article>
  );
}

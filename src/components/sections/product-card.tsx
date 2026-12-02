import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Product } from "@/content/products";
import { StatusBadge } from "@/components/ui/status-badge";

export function ProductCard({ product, headingLevel = 3 }: { product: Product; headingLevel?: 2 | 3 }) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-[var(--radius-card)] border border-border bg-white p-6 transition-shadow duration-200 hover:shadow-lg hover:shadow-slate-900/5 md:p-8">
      <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1" style={{ backgroundColor: product.accent.primary }} />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-medium" style={{ color: product.accent.primary }}>
          {product.category}
        </p>
        <StatusBadge status={product.status} />
      </div>
      <Heading className="mt-5 text-2xl font-semibold tracking-tight text-ink">
        <Link href={product.href} className="after:absolute after:inset-0 after:content-['']">
          {product.name}
        </Link>
      </Heading>
      <p className="mt-1 text-lg font-medium text-ink">{product.tagline}</p>
      <p className="mt-3 flex-1 leading-relaxed text-muted">{product.summary}</p>
      <p className="mt-6 inline-flex items-center gap-2 text-[0.9375rem] font-semibold text-blue" aria-hidden="true">
        {product.cardCta}
        <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none" />
      </p>
    </article>
  );
}

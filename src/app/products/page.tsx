import { productList } from "@/content/products";
import { pageMetadata } from "@/lib/metadata";
import { PageHeader } from "@/components/ui/page-header";
import { Section } from "@/components/ui/section";
import { ProductCard } from "@/components/sections/product-card";
import { CtaBanner } from "@/components/sections/cta-banner";

export const metadata = pageMetadata({
  title: "Products",
  description:
    "The Pegasus product portfolio: TaraPickle for the pickleball community and Pegasus Hephaestus for HR operations.",
  path: "/products",
});

export default function ProductsPage() {
  return (
    <>
      <PageHeader
        eyebrow="Products"
        title="Products built around real people."
        lead="Pegasus builds and owns its products. Each has its own identity and focus, developed with the same engineering approach."
      />
      <Section labelledBy="portfolio-title">
        <h2 id="portfolio-title" className="sr-only">
          Product portfolio
        </h2>
        <ul className="grid gap-6 md:grid-cols-2">
          {productList.map((product) => (
            <li key={product.slug}>
              <ProductCard product={product} />
            </li>
          ))}
        </ul>
        <p className="mt-8 max-w-3xl text-sm text-muted">
          Both products are in development. We will share availability details when they are confirmed — in the
          meantime, we welcome inquiries from people and organizations who would like to follow along.
        </p>
      </Section>
      <CtaBanner
        id="products-cta-title"
        title="Want to follow a product’s progress?"
        body="Let us know which product interests you and how you might use it."
        cta={{ label: "Get in touch", href: "/contact" }}
      />
    </>
  );
}

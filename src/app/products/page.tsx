import { pageMetadata } from "@/lib/metadata";
import { PageHeader } from "@/components/ui/page-header";
import { Section } from "@/components/ui/section";
import { ProductPortfolio } from "@/components/sections/product-panel";
import { CtaBanner } from "@/components/sections/cta-banner";

export const metadata = pageMetadata({
  title: "Products",
  description:
    "The Pegasus product portfolio: TaraPickle for the pickleball community, and Pegasus Olympus, Ares, Hephaestus and Hermes for business operations.",
  path: "/products",
});

export default function ProductsPage() {
  return (
    <>
      <PageHeader
        title="Products built around real people."
        lead="Pegasus builds and owns its products. Each has its own identity and focus, developed with the same engineering approach."
      />
      <Section labelledBy="portfolio-title">
        <h2 id="portfolio-title" className="sr-only">
          Product portfolio
        </h2>
        <ProductPortfolio />
        <p className="mt-8 max-w-3xl text-sm text-muted">
          All of our products are in development. We will share availability details when they are confirmed — in the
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

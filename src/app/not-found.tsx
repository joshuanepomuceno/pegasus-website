import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/button-link";
import { Eyebrow } from "@/components/ui/section";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <section aria-labelledby="nf-title" className="container-page py-24 md:py-32">
      <div className="max-w-xl">
        <Eyebrow>404</Eyebrow>
        <h1 id="nf-title" className="mt-3 text-h1 font-semibold text-ink">
          We couldn’t find that page.
        </h1>
        <p className="mt-5 text-lead text-muted">The page may have moved, or the address may be mistyped.</p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <ButtonLink href="/">Back to home</ButtonLink>
          <ButtonLink href="/products" variant="secondary">
            View products
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}

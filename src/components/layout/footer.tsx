import Link from "next/link";
import { cacheLife } from "next/cache";
import { company, featureFlags, mainNavigation } from "@/content/company";
import { productList } from "@/content/products";
import { getPublicEntityName } from "@/lib/site";
import { Logo } from "./logo";

/** Cached so the static shell carries the year; refreshed daily. */
async function CopyrightYear() {
  "use cache";
  cacheLife("days");
  return <>{new Date().getFullYear()}</>;
}

const linkClass = "text-sm text-slate-300 transition-colors duration-150 hover:text-white";

export function Footer() {
  const companyLinks = mainNavigation.filter((item) => !item.children);

  return (
    <footer className="on-dark bg-ink text-white">
      <div className="container-page py-14 md:py-16">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <Link href="/" className="inline-block rounded-md">
              <Logo dark />
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-300">{company.footerDescription}</p>
            {company.publicEmail ? (
              <p className="mt-4 text-sm">
                <a className={linkClass} href={`mailto:${company.publicEmail}`}>
                  {company.publicEmail}
                </a>
              </p>
            ) : null}
          </div>

          <nav aria-label="Company" className="md:col-span-2">
            <h2 className="text-sm font-semibold text-white">Company</h2>
            <ul className="mt-4 grid gap-3">
              {companyLinks.map((item) => (
                <li key={item.href}>
                  <Link className={linkClass} href={item.href}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Products" className="md:col-span-3">
            <h2 className="text-sm font-semibold text-white">Products</h2>
            <ul className="mt-4 grid gap-3">
              <li>
                <Link className={linkClass} href="/products">
                  All products
                </Link>
              </li>
              {productList.map((product) => (
                <li key={product.slug}>
                  <Link className={linkClass} href={product.href}>
                    {product.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Legal" className="md:col-span-2">
            <h2 className="text-sm font-semibold text-white">Legal</h2>
            <ul className="mt-4 grid gap-3">
              <li>
                <Link className={linkClass} href="/privacy">
                  Privacy
                </Link>
              </li>
              {featureFlags.showTerms ? (
                <li>
                  <Link className={linkClass} href="/terms">
                    Terms
                  </Link>
                </li>
              ) : null}
            </ul>
            {company.socialLinks.length > 0 ? (
              <ul className="mt-6 flex flex-wrap gap-3">
                {company.socialLinks.map((social) => (
                  <li key={social.href}>
                    <a className={linkClass} href={social.href} rel="noopener noreferrer" target="_blank">
                      {social.label}
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}
          </nav>
        </div>

        <div className="mt-12 border-t border-white/10 pt-6 text-sm text-slate-400">
          <p>
            © <CopyrightYear /> {getPublicEntityName()}. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}

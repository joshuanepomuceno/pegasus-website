import { ButtonLink } from "@/components/ui/button-link";

export function CtaBanner({
  id,
  title,
  body,
  cta,
}: {
  id: string;
  title: string;
  body: string;
  cta: { label: string; href: string };
}) {
  return (
    <section aria-labelledby={id} className="bg-white py-16 md:py-24">
      <div className="container-page">
        <div className="on-dark relative overflow-hidden rounded-2xl bg-navy px-6 py-12 text-white md:px-12 md:py-16">
          <svg
            aria-hidden="true"
            focusable="false"
            viewBox="0 0 400 300"
            className="pointer-events-none absolute -right-10 bottom-0 hidden h-full opacity-30 md:block"
          >
            <path d="M40 300 L200 60 L240 130 L130 300 Z" fill="#2563EB" />
            <path d="M150 300 L250 150 L290 215 L235 300 Z" fill="#93C5FD" />
          </svg>
          <div className="relative max-w-xl">
            <h2 id={id} className="text-h2 font-semibold">
              {title}
            </h2>
            <p className="mt-4 text-lead text-slate-300">{body}</p>
            <div className="mt-8">
              <ButtonLink href={cta.href} variant="light" arrow>
                {cta.label}
              </ButtonLink>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

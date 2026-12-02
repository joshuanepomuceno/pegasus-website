import { ButtonLink } from "@/components/ui/button-link";
import { WingLines } from "./drawings";

/** Closing call to action: a full-width teal band with the Pegasus mark drawn large. */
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
    <section aria-labelledby={id} className="on-dark relative overflow-hidden bg-teal-700 text-white">
      <WingLines className="pointer-events-none absolute bottom-0 right-0 hidden h-[110%] max-h-[26rem] md:block" />
      <div className="container-page relative py-16 md:py-24">
        <div className="max-w-xl">
          <h2 id={id} className="text-h2 font-semibold text-balance">
            {title}
          </h2>
          <p className="mt-4 text-lead text-teal-50">{body}</p>
          <div className="mt-8">
            <ButtonLink href={cta.href} variant="light" arrow>
              {cta.label}
            </ButtonLink>
          </div>
        </div>
      </div>
    </section>
  );
}

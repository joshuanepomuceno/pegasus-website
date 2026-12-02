import Image from "next/image";
import { company } from "@/content/company";
import pegasusIcon from "../../../public/brand/pegasus-icon.png";
import pegasusIconOnDark from "../../../public/brand/pegasus-icon-on-dark.png";

/**
 * Approved Pegasus mark (winged horse in charcoal, teal and slate).
 * Source files live in public/brand/. The on-dark version swaps charcoal for white.
 */
export function LogoMark({ dark = false, className = "h-9 w-auto" }: { dark?: boolean; className?: string }) {
  return <Image src={dark ? pegasusIconOnDark : pegasusIcon} alt="" className={className} loading={dark ? "lazy" : "eager"} />;
}

export function Logo({ dark = false }: { dark?: boolean }) {
  const [first, ...rest] = company.displayName.split(" ");
  return (
    <span className="inline-flex items-center gap-3">
      <LogoMark dark={dark} />
      <span aria-hidden="true" className={`h-7 w-px ${dark ? "bg-white/25" : "bg-border"}`} />
      <span className={`whitespace-nowrap text-[1.125rem] tracking-tight ${dark ? "text-white" : "text-ink"}`}>
        <span className="font-bold">{first}</span> <span className="font-normal">{rest.join(" ")}</span>
      </span>
    </span>
  );
}

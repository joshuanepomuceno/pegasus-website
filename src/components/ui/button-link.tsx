import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { ArrowRight } from "lucide-react";

type Variant = "primary" | "secondary" | "ghost" | "light" | "outline-light";

const base =
  "group/btn inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-5 py-2.5 text-[0.9375rem] font-semibold transition-colors duration-200 motion-reduce:transition-none";

const variants: Record<Variant, string> = {
  primary: "bg-teal-700 text-white hover:bg-teal-800",
  secondary: "border border-border bg-white text-ink hover:border-slate-300 hover:bg-surface",
  ghost: "px-0 text-teal-700 hover:text-teal-800 hover:underline underline-offset-4",
  light: "bg-white text-charcoal hover:bg-slate-100",
  "outline-light": "border border-white/30 text-white hover:border-white/60 hover:bg-white/5",
};

export function buttonClasses(variant: Variant = "primary", className = "") {
  return `${base} ${variants[variant]} ${className}`.trim();
}

type ButtonLinkProps = Omit<ComponentProps<typeof Link>, "className"> & {
  variant?: Variant;
  arrow?: boolean;
  className?: string;
  children: ReactNode;
};

export function ButtonLink({ variant = "primary", arrow = false, className, children, ...props }: ButtonLinkProps) {
  return (
    <Link className={buttonClasses(variant, className)} {...props}>
      {children}
      {arrow ? <ArrowRight aria-hidden="true" className="size-4 shrink-0 transition-transform duration-200 ease-out group-hover/btn:translate-x-0.5 motion-reduce:transition-none" /> : null}
    </Link>
  );
}

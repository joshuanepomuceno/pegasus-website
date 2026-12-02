import { company } from "@/content/company";

/**
 * PLACEHOLDER MARK — abstract geometric wing. Not an approved logo.
 * Replace with the approved SVG (also update public/brand/ and src/app/icon.svg).
 */
export function LogoMark({ className = "size-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true" focusable="false">
      <rect width="32" height="32" rx="8" fill="#142B49" />
      <path d="M7 22 L16 8 L18.5 12 L12 22 Z" fill="#93C5FD" />
      <path d="M13.5 22 L19.5 12.5 L22 16.5 L18.5 22 Z" fill="#FFFFFF" />
      <path d="M20 22 L23 17.5 L25 22 Z" fill="#2563EB" />
    </svg>
  );
}

export function Logo({ dark = false }: { dark?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <LogoMark />
      <span className={`whitespace-nowrap text-[1.0625rem] font-semibold tracking-tight ${dark ? "text-white" : "text-ink"}`}>
        {company.displayName}
      </span>
    </span>
  );
}

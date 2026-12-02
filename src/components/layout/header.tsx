"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { ChevronDown, Menu, X } from "lucide-react";
import { company, mainNavigation, primaryCta, type NavItem } from "@/content/company";
import { buttonClasses } from "@/components/ui/button-link";
import { Logo } from "./logo";

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

/** Closes when the route changes, on Escape, or when focus/click leaves it. */
function useDisclosure(pathname: string) {
  const [open, setOpen] = useState(false);
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }
  return [open, setOpen] as const;
}

function ProductsMenu({ item, pathname }: { item: NavItem; pathname: string }) {
  const [open, setOpen] = useDisclosure(pathname);
  const panelId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const active = isActive(pathname, item.href);

  useEffect(() => {
    if (!open) return;
    function onPointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, setOpen]);

  return (
    <div
      ref={rootRef}
      className="relative"
      onBlur={(event) => {
        if (!rootRef.current?.contains(event.relatedTarget as Node | null)) setOpen(false);
      }}
    >
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((v) => !v)}
        className={`inline-flex min-h-11 items-center gap-1 rounded-md px-3 text-[0.9375rem] font-medium transition-colors duration-150 hover:text-teal-700 ${
          active ? "text-teal-700" : "text-ink"
        }`}
      >
        {item.label}
        <ChevronDown
          aria-hidden="true"
          className={`size-4 transition-transform duration-200 motion-reduce:transition-none ${open ? "rotate-180" : ""}`}
        />
      </button>
      <div
        id={panelId}
        hidden={!open}
        className="m-menu absolute left-1/2 top-full z-50 mt-2 w-80 -translate-x-1/2 rounded-[var(--radius-card)] border border-border bg-white p-2 shadow-lg shadow-slate-900/5"
      >
        <ul className="grid gap-1">
          {item.children?.map((child) => (
            <li key={child.href}>
              <Link
                href={child.href}
                aria-current={pathname === child.href ? "page" : undefined}
                className="block rounded-lg px-3 py-2.5 transition-colors duration-150 hover:bg-surface"
              >
                <span className="block text-sm font-semibold text-ink">{child.label}</span>
                <span className="mt-0.5 block text-sm text-muted">{child.description}</span>
              </Link>
            </li>
          ))}
          <li className="mt-1 border-t border-border pt-1">
            <Link
              href={item.href}
              aria-current={pathname === item.href ? "page" : undefined}
              className="block rounded-lg px-3 py-2.5 text-sm font-semibold text-teal-700 transition-colors duration-150 hover:bg-surface"
            >
              View all products
            </Link>
          </li>
        </ul>
      </div>
    </div>
  );
}

function MobileMenu({ pathname }: { pathname: string }) {
  const [open, setOpen] = useDisclosure(pathname);
  const panelId = useId();
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, setOpen]);

  return (
    <div className="lg:hidden">
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((v) => !v)}
        className="inline-flex size-11 items-center justify-center rounded-lg border border-border text-ink transition-colors duration-150 hover:bg-surface"
      >
        {open ? <X aria-hidden="true" className="size-5" /> : <Menu aria-hidden="true" className="size-5" />}
        <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
      </button>
      <div
        id={panelId}
        hidden={!open}
        className="m-menu absolute inset-x-0 top-full max-h-[calc(100dvh-4rem)] overflow-y-auto border-b border-border bg-white shadow-lg shadow-slate-900/5"
      >
        <nav aria-label="Mobile" className="container-page py-4">
          <ul className="grid gap-1">
            {mainNavigation.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={pathname === item.href ? "page" : undefined}
                  className={`flex min-h-11 items-center rounded-lg px-3 text-base font-medium hover:bg-surface ${
                    isActive(pathname, item.href) ? "text-teal-700" : "text-ink"
                  }`}
                >
                  {item.label}
                </Link>
                {item.children ? (
                  <ul className="ml-3 grid gap-1 border-l border-border pl-3">
                    {item.children.map((child) => (
                      <li key={child.href}>
                        <Link
                          href={child.href}
                          aria-current={pathname === child.href ? "page" : undefined}
                          className={`flex min-h-11 items-center rounded-lg px-3 text-[0.9375rem] hover:bg-surface ${
                            pathname === child.href ? "text-teal-700" : "text-muted"
                          }`}
                        >
                          {child.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </li>
            ))}
          </ul>
          <Link href={primaryCta.href} className={buttonClasses("primary", "mt-4 w-full")}>
            {primaryCta.label}
          </Link>
        </nav>
      </div>
    </div>
  );
}

export function Header() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-white/95 backdrop-blur-sm supports-[backdrop-filter]:bg-white/85">
      <div className="container-page relative flex h-16 items-center justify-between gap-6">
        <Link href="/" className="rounded-md" aria-label={`${company.displayName} home`}>
          <Logo />
        </Link>

        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {mainNavigation.map((item) => (
              <li key={item.href}>
                {item.children ? (
                  <ProductsMenu item={item} pathname={pathname} />
                ) : (
                  <Link
                    href={item.href}
                    aria-current={pathname === item.href ? "page" : undefined}
                    className={`inline-flex min-h-11 items-center rounded-md px-3 text-[0.9375rem] font-medium transition-colors duration-150 hover:text-teal-700 ${
                      isActive(pathname, item.href) ? "text-teal-700" : "text-ink"
                    }`}
                  >
                    {item.label}
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-3">
          <div className="hidden lg:block">
            <Link href={primaryCta.href} className={buttonClasses("primary", "min-h-10 py-2")}>
              {primaryCta.label}
            </Link>
          </div>
          <MobileMenu pathname={pathname} />
        </div>
      </div>
    </header>
  );
}

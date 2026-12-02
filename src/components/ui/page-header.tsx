import type { ReactNode } from "react";
import { Eyebrow } from "./section";

export function PageHeader({
  eyebrow,
  title,
  lead,
  children,
}: {
  eyebrow?: string;
  title: string;
  lead?: string;
  children?: ReactNode;
}) {
  return (
    <header className="border-b border-border bg-surface">
      <div className="container-page py-16 md:py-24">
        <div className="max-w-3xl">
          {eyebrow ? <Eyebrow>{eyebrow}</Eyebrow> : null}
          <h1 className="mt-3 text-h1 font-semibold text-ink">{title}</h1>
          {lead ? <p className="mt-5 text-lead text-muted">{lead}</p> : null}
          {children}
        </div>
      </div>
    </header>
  );
}

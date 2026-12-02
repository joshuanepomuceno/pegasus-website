import type { ReactNode } from "react";
import Link from "next/link";
import { headers } from "next/headers";
import { connection } from "next/server";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { getAdminPassword, isAdminAuthorized } from "@/lib/admin-auth";

/** Re-checks the admin password inside the page (src/proxy.ts checks it first). */
export async function isAdminRequest(): Promise<boolean> {
  await connection();
  return isAdminAuthorized((await headers()).get("authorization"), getAdminPassword());
}

export function SignInRequired() {
  return <p className="container-page py-16 text-muted">Sign-in required.</p>;
}

export function BackLink() {
  return (
    <Link href="/admin/sales" className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-teal-700 hover:underline">
      <ArrowLeft aria-hidden="true" className="size-4" />
      Sales admin
    </Link>
  );
}

export function SuccessNotice({ children }: { children: ReactNode }) {
  return (
    <div role="status" className="flex gap-3 rounded-[var(--radius-card)] border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
      <CheckCircle2 aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      <div>{children}</div>
    </div>
  );
}

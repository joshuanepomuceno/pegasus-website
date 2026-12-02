import { Suspense } from "react";
import type { Metadata } from "next";
import { isRedisConfigured } from "@/lib/redis";
import { RepForm } from "@/components/sales/rep-form";
import { BackLink, SignInRequired, isAdminRequest } from "../../admin-shell";

export const metadata: Metadata = { title: "Add a sales rep", robots: { index: false, follow: false } };

async function NewRep() {
  if (!(await isAdminRequest())) return <SignInRequired />;
  return (
    <section aria-labelledby="new-rep" className="container-page py-10 md:py-14">
      <div className="mx-auto max-w-2xl">
        <BackLink />
        <h1 id="new-rep" className="mt-4 text-h2 font-semibold text-ink">
          Add a sales rep
        </h1>
        <p className="mt-2 text-muted">They’ll get their own QR code and NFC link as soon as you save.</p>
        <div className="mt-8">
          {isRedisConfigured() ? (
            <RepForm rep={null} />
          ) : (
            <p className="text-muted">Connect Redis in Vercel → Storage to add reps here.</p>
          )}
        </div>
      </div>
    </section>
  );
}

export default function NewRepPage() {
  return (
    <Suspense fallback={<div aria-busy="true" className="container-page min-h-[50vh] py-14" />}>
      <NewRep />
    </Suspense>
  );
}

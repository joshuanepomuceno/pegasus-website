"use client";

import { useState, useSyncExternalStore } from "react";
import { Check, Copy, Share2 } from "lucide-react";

const button =
  "inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-[0.9375rem] font-semibold transition-colors duration-200 motion-reduce:transition-none";

const noopSubscribe = () => () => {};

/** Copy / share the rep's link (for chat apps when a QR scan isn't practical). */
export function ShareLinkButtons({ url, name }: { url: string; name: string }) {
  const [copied, setCopied] = useState(false);
  // False on the server and first paint, so hydration matches; true afterwards on phones that support sharing.
  const canShare = useSyncExternalStore(
    noopSubscribe,
    () => typeof navigator.share === "function",
    () => false,
  );

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Copy this link:", url);
    }
  }

  return (
    <div className="flex flex-wrap gap-3">
      <button type="button" onClick={copy} className={`${button} bg-teal-700 text-white hover:bg-teal-800`}>
        {copied ? <Check aria-hidden="true" className="size-4" /> : <Copy aria-hidden="true" className="size-4" />}
        {copied ? "Link copied" : "Copy link"}
      </button>
      {canShare ? (
        <button
          type="button"
          onClick={() => navigator.share({ title: `${name} · Pegasus`, url }).catch(() => undefined)}
          className={`${button} border border-border bg-white text-ink hover:bg-surface`}
        >
          <Share2 aria-hidden="true" className="size-4" />
          Share
        </button>
      ) : null}
      <p aria-live="polite" className="sr-only">
        {copied ? "Link copied to clipboard." : ""}
      </p>
    </div>
  );
}

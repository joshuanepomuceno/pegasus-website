import type { Metadata } from "next";
import { company } from "@/content/company";

/** Builds per-page metadata with a canonical URL and Open Graph data. */
export function pageMetadata({
  title,
  description,
  path,
}: {
  title: string;
  description: string;
  path: string;
}): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title: `${title} | ${company.displayName}`,
      description,
      url: path,
      siteName: company.displayName,
      type: "website",
      locale: "en_PH",
    },
    twitter: { card: "summary_large_image", title: `${title} | ${company.displayName}`, description },
  };
}

import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { GeistMono } from "geist/font/mono";
import { company } from "@/content/company";
import { getPublicEntityName, getSiteUrl, isIndexable } from "@/lib/site";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-jakarta",
});

const indexable = isIndexable();

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: `${company.displayName} — ${company.tagline}`,
    template: `%s | ${company.displayName}`,
  },
  description: company.description,
  applicationName: company.displayName,
  alternates: { canonical: "/" },
  openGraph: {
    title: `${company.displayName} — ${company.tagline}`,
    description: company.description,
    url: "/",
    siteName: company.displayName,
    type: "website",
    locale: "en_PH",
  },
  twitter: { card: "summary_large_image" },
  robots: indexable
    ? { index: true, follow: true }
    : { index: false, follow: false, googleBot: { index: false, follow: false } },
  formatDetection: { telephone: false, email: false, address: false },
};

export const viewport: Viewport = {
  themeColor: "#1F2933",
  colorScheme: "light",
};

/** Organization structured data — confirmed facts only (name and URL). */
const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: getPublicEntityName(),
  url: getSiteUrl(),
  description: company.description,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${jakarta.variable} ${GeistMono.variable}`}>
      <body className="flex min-h-dvh flex-col">
        <a
          href="#main"
          className="sr-only z-50 rounded-md bg-ink px-4 py-3 text-sm font-semibold text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        >
          Skip to main content
        </a>
        <Header />
        <main id="main" tabIndex={-1} className="flex-1 focus:outline-none">
          {children}
        </main>
        <Footer />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationJsonLd).replace(/</g, "\\u003c"),
          }}
        />
      </body>
    </html>
  );
}

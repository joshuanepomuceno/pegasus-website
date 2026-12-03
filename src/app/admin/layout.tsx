import type { Metadata } from "next";

/** Private, per-request pages: allowed to block instead of serving a static shell. */
export const instant = false;

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false, nocache: true },
};

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return <div className="container-page py-12 md:py-16">{children}</div>;
}

import Link from "next/link";
import { Inbox, Users } from "lucide-react";

export const metadata = { title: "Admin" };

const areas = [
  {
    href: "/admin/inquiries",
    title: "Inquiries",
    body: "Quote requests and questions sent through the website.",
    Icon: Inbox,
  },
  {
    href: "/admin/sales",
    title: "Sales reps",
    body: "Rep cards, tap and scan links, and inquiry statistics.",
    Icon: Users,
  },
];

export default function AdminHome() {
  return (
    <div className="container-page py-12 md:py-16">
      <h1 className="text-3xl font-semibold tracking-tight text-ink">Admin</h1>
      <ul className="mt-8 grid gap-4 sm:grid-cols-2">
        {areas.map(({ href, title, body, Icon }) => (
          <li key={href}>
            <Link
              href={href}
              className="flex h-full gap-4 rounded-[var(--radius-card)] border border-border bg-white p-6 transition-colors hover:border-teal-700"
            >
              <Icon aria-hidden="true" className="size-6 shrink-0 text-teal-700" />
              <span>
                <span className="block text-lg font-semibold text-ink">{title}</span>
                <span className="mt-1 block text-sm leading-relaxed text-muted">{body}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

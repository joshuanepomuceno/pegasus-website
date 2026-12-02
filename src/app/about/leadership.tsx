import { leadership } from "@/content/leadership";
import { Section, SectionHeading } from "@/components/ui/section";

/** Rendered only when featureFlags.showLeadership is true. No headshots. */
export function Leadership() {
  return (
    <Section labelledBy="leadership-title">
      <SectionHeading id="leadership-title" eyebrow="Leadership" title="The team behind Pegasus." />
      <ul className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {leadership.map((person) => (
          <li key={person.name} className="rounded-[var(--radius-card)] border border-border bg-white p-6">
            <p className="text-lg font-semibold text-ink">{person.name}</p>
            <p className="mt-1 text-sm font-medium text-blue">{person.role}</p>
            <p className="mt-3 text-sm text-muted">{person.focus}</p>
          </li>
        ))}
      </ul>
    </Section>
  );
}

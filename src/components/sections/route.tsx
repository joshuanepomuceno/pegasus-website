/**
 * A process drawn as one route through stations. Horizontal on wide
 * screens, vertical on phones. `loop` draws a return path from the last
 * station to the first (an iterative process).
 */
export function Route({
  steps,
  dark = false,
  loop,
}: {
  steps: readonly { title: string; body: string }[];
  dark?: boolean;
  loop?: string;
}) {
  const line = dark ? "bg-light-blue/40" : "bg-border";
  const dot = dark ? "border-light-blue bg-navy" : "border-blue bg-white";
  const cols = steps.length === 5 ? "lg:grid-cols-5" : "lg:grid-cols-4";
  return (
    <div>
      <ol className={`motion-view relative grid gap-0 lg:gap-8 ${cols}`}>
        {steps.map((step, i) => (
          <li key={step.title} className="relative pb-8 pl-10 lg:pb-0 lg:pl-0 lg:pt-10">
            {/* connector */}
            {i < steps.length - 1 ? (
              <span
                aria-hidden="true"
                className={`m-route d${i + 1} absolute left-[7px] top-4 h-full w-0.5 lg:left-4 lg:top-[7px] lg:h-0.5 lg:w-[calc(100%+2rem)] ${line}`}
              />
            ) : null}
            <span
              aria-hidden="true"
              className={`m-pop d${i + 1} absolute left-0 top-1 size-4 rounded-full border-[3px] lg:top-0 ${dot} ${i === 0 ? (dark ? "bg-light-blue" : "bg-blue") : ""}`}
            />
            <h3 className={`text-xl font-semibold ${dark ? "text-white" : "text-ink"}`}>{step.title}</h3>
            <p className={`mt-2 leading-relaxed ${dark ? "text-slate-300" : "text-muted"}`}>{step.body}</p>
          </li>
        ))}
      </ol>
      {loop ? (
        <p className={`mt-2 flex items-center gap-3 text-sm lg:mt-10 ${dark ? "text-light-blue" : "text-blue"}`}>
          <svg aria-hidden="true" viewBox="0 0 48 24" className="h-5 w-12 shrink-0">
            <path d="M46 2 V10 Q46 16 40 16 H4" fill="none" stroke="currentColor" strokeWidth="2" />
            <path d="M10 10 L4 16 L10 22" fill="none" stroke="currentColor" strokeWidth="2" />
          </svg>
          {loop}
        </p>
      ) : null}
    </div>
  );
}

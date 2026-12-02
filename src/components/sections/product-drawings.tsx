import { motionClass, type DrawingProps } from "./drawing-types";

/*
 * Conceptual drawings for the Pegasus business products. Decorative and
 * illustrative only — not screenshots. All share a 430 × 230 canvas.
 */

const label = { fontSize: 13, fontWeight: 600 } as const;

/** Olympus (CMS): a page being edited, with its publishing states. */
export function ContentEditor({ className = "", motion = "view", frame }: DrawingProps) {
  const ink = "#C7D2FE";
  const panel = "#2E2A6B";
  const accent = "#818CF8";
  return (
    <svg {...frame} viewBox="0 0 430 230" className={`${motionClass(motion)} ${className}`} aria-hidden="true" focusable="false">
      {/* Page canvas */}
      <rect x="0" y="0" width="270" height="230" rx="10" fill={panel} />
      <rect className="m-grow-x d1" x="20" y="20" width="150" height="14" rx="7" fill="#FFFFFF" />
      {/* Hero image block with a mountain (Olympus) */}
      <g className="m-rise d2">
        <rect x="20" y="48" width="230" height="96" rx="8" fill="#211E4E" />
        <path d="M30 144 L105 74 L135 102 L165 70 L240 144 Z" fill={accent} />
        <path d="M105 74 L118 86 L110 92 L100 82 Z M165 70 L178 82 L168 88 L158 79 Z" fill="#FFFFFF" />
        <circle cx="215" cy="74" r="10" fill={ink} />
      </g>
      {[160, 178, 196].map((y, i) => (
        <rect key={y} className={`m-grow-x d${i + 3}`} x="20" y={y} width={[230, 200, 140][i]} height="8" rx="4" fill={ink} opacity="0.45" />
      ))}
      {/* Publishing states */}
      {[
        { t: "Draft", on: false },
        { t: "In review", on: false },
        { t: "Published", on: true },
      ].map((row, i) => (
        <g key={row.t} className={`m-rise d${i + 4}`}>
          <rect x="286" y={i * 78} width="144" height="66" rx="10" fill={panel} stroke={row.on ? accent : "none"} strokeWidth="2" />
          <text x="302" y={i * 78 + 28} fill="#FFFFFF" {...label}>
            {row.t}
          </text>
          <rect x="302" y={i * 78 + 40} width="34" height="16" rx="8" fill={row.on ? accent : "#211E4E"} />
          <circle cx={row.on ? 328 : 310} cy={i * 78 + 48} r="6" fill={row.on ? "#FFFFFF" : ink} opacity={row.on ? 1 : 0.6} />
        </g>
      ))}
    </svg>
  );
}

/** Ares (project management): a task board moving work to done. */
export function TaskBoard({ className = "", motion = "view", frame }: DrawingProps) {
  const ink = "#FECACA";
  const card = "#5A2226";
  const accent = "#F87171";
  const columns = [
    { t: "To do", cards: [44, 30, 38] },
    { t: "Doing", cards: [38, 44] },
    { t: "Done", cards: [30, 38] },
  ];
  return (
    <svg {...frame} viewBox="0 0 430 230" className={`${motionClass(motion)} ${className}`} aria-hidden="true" focusable="false">
      {columns.map((col, c) => {
        const x = c * 146;
        let y = 34;
        return (
          <g key={col.t}>
            <text x={x + 4} y="18" fill={ink} {...label}>
              {col.t}
            </text>
            <rect x={x} y="28" width="138" height="202" rx="10" fill="#FFFFFF" opacity="0.04" />
            {col.cards.map((h, i) => {
              const top = y + 6;
              y = top + h;
              return (
                <g key={i} className={`m-rise d${c * 2 + i + 1}`}>
                  <rect x={x + 8} y={top} width="122" height={h} rx="7" fill={card} />
                  <rect x={x + 18} y={top + 10} width={[72, 88, 60][i % 3]} height="7" rx="3.5" fill={ink} opacity="0.75" />
                  {h > 34 ? <rect x={x + 18} y={top + 24} width="44" height="6" rx="3" fill={ink} opacity="0.35" /> : null}
                  {c === 1 && i === 0 ? (
                    <>
                      <rect x={x + 76} y={top + 24} width="44" height="6" rx="3" fill="#3F1518" />
                      <rect className="m-grow-x d4" x={x + 76} y={top + 24} width="28" height="6" rx="3" fill={accent} />
                    </>
                  ) : null}
                  {c === 2 ? (
                    <path d={`M${x + 108} ${top + h / 2 - 1} l5 5 l9 -10`} fill="none" stroke={accent} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                  ) : null}
                </g>
              );
            })}
          </g>
        );
      })}
    </svg>
  );
}

/** Hermes (accounting and CRM): a sales pipeline feeding an invoice. */
export function SalesLedger({ className = "", motion = "view", frame }: DrawingProps) {
  const ink = "#99F6E4";
  const panel = "#164A48";
  const accent = "#2DD4BF";
  const stages = [
    { t: "Leads", w: 200 },
    { t: "Qualified", w: 150 },
    { t: "Proposal", w: 104 },
    { t: "Won", w: 66 },
  ];
  return (
    <svg {...frame} viewBox="0 0 430 230" className={`${motionClass(motion)} ${className}`} aria-hidden="true" focusable="false">
      {stages.map((s, i) => (
        <g key={s.t}>
          <text x="0" y={i * 56 + 18} fill={ink} {...label}>
            {s.t}
          </text>
          <rect x="0" y={i * 56 + 26} width="200" height="16" rx="8" fill={panel} />
          <rect className={`m-grow-x d${i + 1}`} x="0" y={i * 56 + 26} width={s.w} height="16" rx="8" fill={i === 3 ? accent : ink} opacity={i === 3 ? 1 : 0.55} />
        </g>
      ))}
      <path className="m-fade d5" d="M206 202 H 238" stroke={accent} strokeWidth="2" strokeDasharray="3 4" />
      {/* Invoice */}
      <g className="m-rise d5">
        <rect x="244" y="0" width="186" height="230" rx="10" fill="#FFFFFF" />
        <rect x="262" y="20" width="70" height="10" rx="5" fill="#0E3433" />
        <rect x="370" y="20" width="42" height="10" rx="5" fill={accent} />
        {[52, 76, 100, 124].map((y, i) => (
          <g key={y}>
            <rect x="262" y={y} width={[92, 72, 84, 60][i]} height="7" rx="3.5" fill="#94A3B8" />
            <rect x="384" y={y} width="28" height="7" rx="3.5" fill="#94A3B8" />
          </g>
        ))}
        <line x1="262" y1="150" x2="412" y2="150" stroke="#CBD5E1" />
        <rect x="262" y="166" width="44" height="10" rx="5" fill="#0E3433" />
        <rect x="366" y="164" width="46" height="14" rx="7" fill="#0E3433" />
        <rect x="262" y="196" width="150" height="18" rx="9" fill={accent} opacity="0.25" />
      </g>
    </svg>
  );
}

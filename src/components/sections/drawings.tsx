import type { ComponentType } from "react";
import { ContentEditor, TaskBoard, SalesLedger } from "./product-drawings";
import { motionClass, type DrawingProps } from "./drawing-types";

/**
 * Original SVG illustrations. All are decorative (aria-hidden) and conceptual:
 * they are not screenshots of shipped software.
 */

type Tone = { line: string; fill: string; accent: string };

export type { Motion, DrawingProps } from "./drawing-types";

/**
 * Pickleball court plan at true proportions: 44 ft × 20 ft, with the 7 ft
 * non-volley zone ("kitchen") on each side of the net. 1 ft = 10 units.
 */
export function CourtPlan({
  className = "",
  tone = { line: "#FFFFFF", fill: "#0A7E45", accent: "#00A3E0" },
  showPlay = true,
  motion = "view",
  frame,
}: DrawingProps & { tone?: Tone; showPlay?: boolean }) {
  return (
    <svg {...frame} viewBox="-12 -12 464 224" className={`${motionClass(motion)} ${className}`} aria-hidden="true" focusable="false">
      <rect x="0" y="0" width="440" height="200" rx="2" fill={tone.fill} />
      <rect x="150" y="0" width="140" height="200" fill={tone.accent} opacity="0.32" />
      <g fill="none" stroke={tone.line} strokeWidth="2.5">
        <rect x="0" y="0" width="440" height="200" />
        <line x1="150" y1="0" x2="150" y2="200" />
        <line x1="290" y1="0" x2="290" y2="200" />
        <line x1="0" y1="100" x2="150" y2="100" />
        <line x1="290" y1="100" x2="440" y2="100" />
      </g>
      <line x1="220" y1="-10" x2="220" y2="210" stroke={tone.line} strokeWidth="5" />
      <line x1="220" y1="-10" x2="220" y2="210" stroke={tone.fill} strokeWidth="1.5" strokeDasharray="3 4" />
      {showPlay ? (
        <g>
          <path className="m-fade d3" d="M70 150 Q 200 10 345 62" fill="none" stroke={tone.line} strokeWidth="2" strokeDasharray="2 7" strokeLinecap="round" opacity="0.85" />
          <circle className="m-pop d5" cx="345" cy="62" r="8" fill="#F4F7A1" stroke={tone.fill} strokeWidth="2" />
          <circle className="m-pop d1" cx="70" cy="150" r="11" fill={tone.line} />
          <circle className="m-pop d2" cx="370" cy="140" r="11" fill={tone.line} opacity="0.7" />
        </g>
      ) : null}
    </svg>
  );
}

const DAYS = ["M", "T", "W", "T", "F", "M", "T", "W", "T", "F"];
/** [row, startDay, length] — conceptual leave bookings. */
const LEAVE: [number, number, number][] = [
  [0, 1, 3],
  [1, 6, 2],
  [2, 3, 1],
  [3, 7, 3],
  [4, 0, 2],
  [4, 5, 1],
];

/** A two-week leave calendar: people as rows, leave as ribbons. */
export function LeaveCalendar({
  className = "",
  tone = { line: "#93C5FD", fill: "#1C3A61", accent: "#93C5FD" },
  motion = "view",
  frame,
}: DrawingProps & { tone?: Tone }) {
  const cell = 36;
  const left = 56;
  const top = 34;
  return (
    <svg {...frame} viewBox="0 0 430 230" className={`${motionClass(motion)} ${className}`} aria-hidden="true" focusable="false">
      {DAYS.map((d, i) => (
        <text
          key={i}
          x={left + i * cell + cell / 2}
          y={20}
          textAnchor="middle"
          fontSize="13"
          fontWeight="500"
          fill={tone.line}
          opacity={i >= 5 ? 0.55 : 0.9}
        >
          {d}
        </text>
      ))}
      {[0, 1, 2, 3, 4].map((row) => (
        <g key={row}>
          <circle cx={22} cy={top + row * cell + cell / 2} r={12} fill={tone.fill} stroke={tone.line} strokeOpacity="0.5" />
          {DAYS.map((_, i) => (
            <rect
              key={i}
              x={left + i * cell + 3}
              y={top + row * cell + 5}
              width={cell - 6}
              height={cell - 10}
              rx="5"
              fill={tone.fill}
            />
          ))}
        </g>
      ))}
      {LEAVE.map(([row, start, len], i) => (
        <rect
          key={i}
          className={`m-grow-x d${i + 1}`}
          x={left + start * cell + 3}
          y={top + row * cell + 5}
          width={len * cell - 6}
          height={cell - 10}
          rx="5"
          fill={tone.accent}
        />
      ))}
      <line x1={left + 5 * cell} y1={top - 4} x2={left + 5 * cell} y2={top + 5 * cell} stroke={tone.line} strokeOpacity="0.35" strokeDasharray="3 4" />
    </svg>
  );
}

function CourtMini(props: DrawingProps) {
  return <CourtPlan {...props} showPlay={false} />;
}

const productModules: { name: string; Drawing: ComponentType<DrawingProps> }[] = [
  { name: "TaraPickle", Drawing: CourtMini },
  { name: "Olympus", Drawing: ContentEditor },
  { name: "Ares", Drawing: TaskBoard },
  { name: "Hephaestus", Drawing: LeaveCalendar },
  { name: "Hermes", Drawing: SalesLedger },
];

/**
 * Hero blueprint: the wing mark constructed with drafting lines, connected
 * by a bus line to every product. Communicates "one company, its products".
 */
export function HeroBlueprint({ className = "" }: { className?: string }) {
  const grid = [];
  for (let x = 0; x <= 720; x += 40) grid.push(<line key={`v${x}`} x1={x} y1="0" x2={x} y2="600" />);
  for (let y = 0; y <= 600; y += 40) grid.push(<line key={`h${y}`} x1="0" y1={y} x2="720" y2={y} />);

  const chipW = 128;
  const gap = 10;
  const chips = productModules.map((m, i) => ({ ...m, x: 21 + i * (chipW + gap) }));

  return (
    <svg viewBox="0 0 720 600" className={`motion-load ${className}`} aria-hidden="true" focusable="false" preserveAspectRatio="xMinYMax meet">
      <g className="m-fade" stroke="#93C5FD" strokeOpacity="0.1" strokeWidth="1">{grid}</g>

      {/* Construction lines */}
      <g className="m-fade d1" fill="none" stroke="#93C5FD" strokeOpacity="0.45" strokeWidth="1.25">
        <circle cx="200" cy="300" r="190" strokeDasharray="4 6" />
        <line x1="200" y1="300" x2="420" y2="40" strokeDasharray="4 6" />
        <line x1="40" y1="300" x2="600" y2="300" />
        <path d="M 200 300 m 70 0 a 70 70 0 0 0 -24 -53" />
      </g>
      <text className="m-fade d6" x="282" y="270" fontSize="14" fill="#93C5FD" fillOpacity="0.8">
        50°
      </text>

      {/* Wing facets */}
      <path className="m-rise d2" d="M90 300 L330 40 L380 130 L210 300 Z" fill="#FFFFFF" />
      <path className="m-rise d3" d="M230 300 L395 150 L445 230 L370 300 Z" fill="#93C5FD" />
      <path className="m-rise d4" d="M390 300 L455 245 L500 300 Z" fill="#2563EB" stroke="#93C5FD" strokeWidth="1.5" />

      <g className="m-fade d5" fill="#142B49" stroke="#93C5FD" strokeWidth="2">
        {[
          [90, 300],
          [330, 40],
          [380, 130],
          [500, 300],
        ].map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="5" />
        ))}
      </g>

      {/* Bus line from the wing to each product */}
      <g fill="none" stroke="#93C5FD" strokeWidth="1.5" strokeOpacity="0.7">
        <path className="m-draw d6" pathLength={1} d="M300 300 V 380" />
        <path className="m-draw d6" pathLength={1} d={`M${chips[0].x + chipW / 2} 380 H ${chips[chips.length - 1].x + chipW / 2}`} />
        {chips.map((c) => (
          <path key={c.name} className="m-draw d7" pathLength={1} d={`M${c.x + chipW / 2} 380 V 420`} />
        ))}
      </g>
      <circle className="m-fade d6" cx="300" cy="380" r="5" fill="#142B49" stroke="#93C5FD" strokeWidth="2" />

      {/* Product modules */}
      {chips.map((c, i) => (
        <g key={c.name} className={`m-rise d${Math.min(9, 7 + Math.ceil(i / 2))}`}>
          <rect x={c.x} y="420" width={chipW} height="150" rx="12" fill="#0F2440" stroke="#93C5FD" strokeOpacity="0.5" />
          <c.Drawing motion="none" frame={{ x: c.x + 10, y: 432, width: chipW - 20, height: 92 }} />
          <text x={c.x + chipW / 2} y="552" textAnchor="middle" fontSize="16" fontWeight="600" fill="#FFFFFF">
            {c.name}
          </text>
        </g>
      ))}
    </svg>
  );
}

/** Large wing used in the closing call-to-action band. */
export function WingLines({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 400 300" className={`motion-view ${className}`} aria-hidden="true" focusable="false" preserveAspectRatio="xMaxYMax meet">
      <g fill="none" stroke="#FFFFFF" strokeOpacity="0.35" strokeWidth="1.5">
        <circle cx="110" cy="300" r="200" strokeDasharray="4 6" />
      </g>
      <path className="m-rise d1" d="M40 300 L230 60 L270 130 L140 300 Z" fill="#FFFFFF" />
      <path className="m-rise d3" d="M160 300 L285 160 L320 220 L255 300 Z" fill="#93C5FD" />
      <path className="m-rise d5" d="M270 300 L325 240 L360 300 Z" fill="#142B49" />
    </svg>
  );
}

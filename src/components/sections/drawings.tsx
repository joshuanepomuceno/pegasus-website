/**
 * Original SVG illustrations. All are decorative (aria-hidden) and conceptual:
 * they are not screenshots of shipped software.
 */

type Tone = { line: string; fill: string; accent: string };

/**
 * Motion: "load" plays once when the page loads (above the fold);
 * "view" is driven by scrolling where the browser supports scroll-driven
 * animation. Elsewhere, and with reduced motion, drawings are simply static.
 * Keyframes live in globals.css (classes prefixed m-).
 */
export type Motion = "load" | "view" | "none";
const motionClass = (m: Motion) => (m === "none" ? "" : `motion-${m}`);

/**
 * Pickleball court plan at true proportions: 44 ft × 20 ft, with the 7 ft
 * non-volley zone ("kitchen") on each side of the net. 1 ft = 10 units.
 */
export function CourtPlan({
  className = "",
  tone = { line: "#FFFFFF", fill: "#0A7E45", accent: "#00A3E0" },
  showPlay = true,
  motion = "view",
}: {
  className?: string;
  tone?: Tone;
  showPlay?: boolean;
  motion?: Motion;
}) {
  return (
    <svg viewBox="-12 -12 464 224" className={`${motionClass(motion)} ${className}`} aria-hidden="true" focusable="false">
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
}: {
  className?: string;
  tone?: Tone;
  motion?: Motion;
}) {
  const cell = 36;
  const left = 56;
  const top = 34;
  return (
    <svg viewBox="0 0 430 230" className={`${motionClass(motion)} ${className}`} aria-hidden="true" focusable="false">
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

/**
 * Hero blueprint: the wing mark constructed with drafting lines, connected
 * to two product modules. Communicates "one company, two products".
 */
export function HeroBlueprint({ className = "" }: { className?: string }) {
  const grid = [];
  for (let x = 0; x <= 720; x += 40) grid.push(<line key={`v${x}`} x1={x} y1="0" x2={x} y2="600" />);
  for (let y = 0; y <= 600; y += 40) grid.push(<line key={`h${y}`} x1="0" y1={y} x2="720" y2={y} />);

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

      {/* Vertex markers */}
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

      {/* Connectors to product modules */}
      <g fill="none" stroke="#93C5FD" strokeWidth="1.5" strokeOpacity="0.7">
        <path className="m-draw d6" pathLength={1} d="M200 300 V 360 Q 200 380 180 380 H 150 Q 130 380 130 400 V 412" />
        <path className="m-draw d6" pathLength={1} d="M440 300 V 360 Q 440 380 460 380 H 520 Q 540 380 540 400 V 412" />
      </g>

      {/* Module: TaraPickle */}
      <g transform="translate(20 412)">
        <g className="m-rise d8">
        <rect width="250" height="170" rx="14" fill="#0F2440" stroke="#93C5FD" strokeOpacity="0.5" />
        <text x="18" y="30" fontSize="18" fontWeight="600" fill="#FFFFFF">
          TaraPickle
        </text>
        <svg x="18" y="46" width="214" height="108" viewBox="-12 -12 464 224">
          <CourtPlanShapes />
        </svg>
        </g>
      </g>

      {/* Module: Hephaestus */}
      <g transform="translate(410 412)">
        <g className="m-rise d9">
        <rect width="270" height="170" rx="14" fill="#0F2440" stroke="#93C5FD" strokeOpacity="0.5" />
        <text x="18" y="30" fontSize="18" fontWeight="600" fill="#FFFFFF">
          Hephaestus
        </text>
        <svg x="14" y="44" width="242" height="118" viewBox="0 0 430 230">
          <LeaveCalendarShapes />
        </svg>
        </g>
      </g>
    </svg>
  );
}

/* Shape-only variants used inside the hero blueprint (no nested <svg> roots). */
function CourtPlanShapes() {
  return (
    <>
      <rect x="0" y="0" width="440" height="200" rx="2" fill="#0A7E45" />
      <rect x="150" y="0" width="140" height="200" fill="#00A3E0" opacity="0.32" />
      <g fill="none" stroke="#FFFFFF" strokeWidth="4">
        <rect x="0" y="0" width="440" height="200" />
        <line x1="150" y1="0" x2="150" y2="200" />
        <line x1="290" y1="0" x2="290" y2="200" />
        <line x1="0" y1="100" x2="150" y2="100" />
        <line x1="290" y1="100" x2="440" y2="100" />
      </g>
      <line x1="220" y1="-10" x2="220" y2="210" stroke="#FFFFFF" strokeWidth="8" />
      <circle cx="345" cy="62" r="14" fill="#F4F7A1" />
    </>
  );
}

function LeaveCalendarShapes() {
  const cell = 36;
  const left = 56;
  const top = 34;
  return (
    <>
      {[0, 1, 2, 3, 4].map((row) => (
        <g key={row}>
          <circle cx={22} cy={top + row * cell + cell / 2} r={12} fill="#1C3A61" stroke="#93C5FD" strokeOpacity="0.5" />
          {DAYS.map((_, i) => (
            <rect key={i} x={left + i * cell + 3} y={top + row * cell + 5} width={cell - 6} height={cell - 10} rx="5" fill="#1C3A61" />
          ))}
        </g>
      ))}
      {LEAVE.map(([row, start, len], i) => (
        <rect key={i} x={left + start * cell + 3} y={top + row * cell + 5} width={len * cell - 6} height={cell - 10} rx="5" fill="#93C5FD" />
      ))}
      {DAYS.map((d, i) => (
        <rect key={`d${i}`} x={left + i * cell + 10} y={10} width={cell - 20} height="6" rx="3" fill="#93C5FD" opacity={i >= 5 ? 0.4 : 0.8} />
      ))}
    </>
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

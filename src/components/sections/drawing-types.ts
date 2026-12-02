/**
 * Motion: "load" plays once when the page loads (above the fold);
 * "view" is driven by scrolling where the browser supports scroll-driven
 * animation. Elsewhere, and with reduced motion, drawings are simply static.
 * Keyframes live in globals.css (classes prefixed m-).
 */
export type Motion = "load" | "view" | "none";
export const motionClass = (m: Motion) => (m === "none" ? "" : `motion-${m}`);

/** `frame` positions the drawing when nested inside another SVG. */
export type DrawingProps = {
  className?: string;
  motion?: Motion;
  frame?: { x: number; y: number; width: number; height: number };
};

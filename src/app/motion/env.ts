/** What this visitor's device and settings allow. Every motion module asks here, so "reduce motion" and touch screens are handled in one place. */
const mq = (q: string) => typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia(q).matches;

/** False for people who ask for less motion, and wherever motion cannot be run or measured (old browsers, tests): content is then simply shown. */
export const motionAllowed = () =>
  typeof window !== "undefined" && typeof window.matchMedia === "function" && !mq("(prefers-reduced-motion: reduce)")
  && typeof IntersectionObserver !== "undefined" && typeof Element.prototype.animate === "function";

/** A real mouse or trackpad: pointer effects (tilt, magnetic buttons, parallax) are not for fingers. */
export const finePointer = () => mq("(hover: hover) and (pointer: fine)");

export const EASE_OUT = "cubic-bezier(0.16, 1, 0.3, 1)";

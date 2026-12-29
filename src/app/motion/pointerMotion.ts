import { finePointer, motionAllowed } from "./env";

/**
 * Pointer effects for mouse and trackpad, from one listener for the whole site. It only writes CSS variables; motion.css decides what they look like:
 *   .vkp-cta, .vkp-cta-light, [data-magnetic]   the button leans a few pixels toward the pointer   --mgx --mgy
 *   [data-tilt="6"]                             the object turns up to that many degrees            --rx --ry
 *   [data-m-card]                               a soft light follows the pointer across the card      --mx --my
 *   [data-parallax]                             the layers inside drift at their own depth          --px --py (from -1 to 1)
 */
const MAGNET = ".vkp-cta, .vkp-cta-light, [data-magnetic]";
const REACH = 7;     // the most a button moves, in pixels

const EFFECTS: { selector: string; vars: [string, string]; at: (el: HTMLElement, x: number, y: number) => [string, string] }[] = [
  { selector: MAGNET, vars: ["--mgx", "--mgy"], at: (_, x, y) => [`${(x * REACH).toFixed(1)}px`, `${(y * REACH * 0.7).toFixed(1)}px`] },
  { selector: "[data-tilt]", vars: ["--ry", "--rx"], at: (el, x, y) => { const d = Number(el.dataset.tilt) || 6; return [`${(x * d).toFixed(2)}deg`, `${(-y * d).toFixed(2)}deg`]; } },
  { selector: "[data-m-card]", vars: ["--mx", "--my"], at: (el, x, y) => [`${((x + 1) / 2 * el.offsetWidth).toFixed(0)}px`, `${((y + 1) / 2 * el.offsetHeight).toFixed(0)}px`] },
  { selector: "[data-parallax]", vars: ["--px", "--py"], at: (_, x, y) => [x.toFixed(3), y.toFixed(3)] },
];

export function startPointerMotion(): () => void {
  if (!motionAllowed() || !finePointer()) return () => {};
  const current: (HTMLElement | null)[] = EFFECTS.map(() => null);
  let frame = 0, last: PointerEvent | null = null;

  const release = (i: number) => { const el = current[i]; if (el) for (const v of EFFECTS[i].vars) el.style.removeProperty(v); current[i] = null; };
  const apply = () => {
    frame = 0; const e = last; if (!e) return;
    const target = e.target instanceof Element ? e.target : null;
    EFFECTS.forEach((fx, i) => {
      const el = target?.closest<HTMLElement>(fx.selector) ?? null;
      if (el !== current[i]) release(i);
      if (!el) return;
      const r = el.getBoundingClientRect(); if (!r.width || !r.height) return;
      const clamp = (n: number) => Math.max(-1, Math.min(1, n));
      const [a, b] = fx.at(el, clamp(((e.clientX - r.left) / r.width) * 2 - 1), clamp(((e.clientY - r.top) / r.height) * 2 - 1));
      el.style.setProperty(fx.vars[0], a); el.style.setProperty(fx.vars[1], b); current[i] = el;
    });
  };
  const onMove = (e: PointerEvent) => { if (e.pointerType === "touch") return; last = e; if (!frame) frame = requestAnimationFrame(apply); };
  const onLeave = () => { last = null; EFFECTS.forEach((_, i) => release(i)); };
  document.addEventListener("pointermove", onMove, { passive: true }); document.documentElement.addEventListener("pointerleave", onLeave);
  return () => { cancelAnimationFrame(frame); onLeave(); document.removeEventListener("pointermove", onMove); document.documentElement.removeEventListener("pointerleave", onLeave); };
}

import { useEffect, useRef } from "react";
import { motionAllowed } from "./env";

/**
 * A figure that counts up to its value when it scrolls into view: "100+", "256-bit", "5X". Only the number moves. The real value is what is rendered, so
 * search engines, screen readers and visitors who reduce motion always get it, and its width is fixed while it counts, so nothing around it moves.
 * A value that does not start with a number above 1 ("0", "24/7", "Local") is shown as it is.
 */
export function CountUp({ value, duration = 1300 }: { value: string; duration?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current, text = el?.firstChild, m = /^(\d+)(?!\d*\/)(.*)$/.exec(value);
    if (!el || !text || !m || Number(m[1]) < 2 || !motionAllowed()) return;
    const end = Number(m[1]); let frame = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect(); el.style.minWidth = `${el.offsetWidth}px`;
      const start = performance.now();
      const step = (now: number) => {
        const t = Math.min(1, (now - start) / duration), eased = 1 - (1 - t) ** 4;
        text.nodeValue = t < 1 ? `${Math.round(end * eased)}${m[2]}` : value;
        if (t < 1) frame = requestAnimationFrame(step); else el.style.minWidth = "";
      };
      frame = requestAnimationFrame(step);
    }, { rootMargin: "0px 0px -8% 0px" });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(frame); text.nodeValue = value; el.style.minWidth = ""; };
  }, [value, duration]);
  return <span ref={ref} className="inline-block tabular-nums">{value}</span>;
}

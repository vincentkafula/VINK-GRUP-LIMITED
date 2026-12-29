import { useEffect, useRef } from "react";

/**
 * The crimson line along the bottom of the header that fills as the page is read. `scope` says whose scrolling it follows: the home page (the document) or
 * the open inner page. In the home header it also marks the header as scrolled, which gives it its frosted, raised look.
 */
export function ScrollProgress({ scope }: { scope: "document" | "page" }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    let frame = 0, source: Element | null = null;
    const draw = () => {
      frame = 0; const bar = ref.current, el = source; if (!bar || !el) return;
      const room = el.scrollHeight - el.clientHeight;
      bar.style.transform = `scaleX(${room > 0 ? Math.min(1, el.scrollTop / room).toFixed(4) : 0})`;
      if (scope === "document") bar.closest("header")?.toggleAttribute("data-scrolled", el.scrollTop > 8);
    };
    const onScroll = (e: Event) => {
      const t = e.target;
      if (scope === "document") { if (t !== document) return; source = document.documentElement; }
      else { if (!(t instanceof HTMLElement) || t.clientHeight < window.innerHeight * 0.5 || !t.closest(".fixed.inset-0")) return; source = t; }
      if (!frame) frame = requestAnimationFrame(draw);
    };
    const reset = () => { if (scope === "page" && ref.current) ref.current.style.transform = "scaleX(0)"; };
    if (scope === "document") { source = document.documentElement; draw(); }
    document.addEventListener("scroll", onScroll, { capture: true, passive: true });       // capture: the scrolling of an inner page does not bubble
    window.addEventListener("vkm:page", reset);
    return () => { cancelAnimationFrame(frame); document.removeEventListener("scroll", onScroll, { capture: true }); window.removeEventListener("vkm:page", reset); };
  }, [scope]);
  return <span ref={ref} aria-hidden="true" className="vkm-progress" />;
}

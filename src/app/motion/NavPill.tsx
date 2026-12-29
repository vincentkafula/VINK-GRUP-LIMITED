import { useLayoutEffect, useRef, useState } from "react";

/**
 * The red pill behind the chosen section in the header. Put it first inside a `relative` nav: it finds the chosen link (aria-current or aria-expanded) and
 * glides to it. Until it has measured the link, the link keeps its own red background, so the choice is always visible.
 */
export function NavPill({ active }: { active: string | null }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [box, setBox] = useState<{ x: number; w: number } | null>(null);
  const [glide, setGlide] = useState(false);
  useLayoutEffect(() => {
    const nav = ref.current?.parentElement; if (!nav) return;
    const measure = () => {
      const link = active ? nav.querySelector<HTMLElement>('a[aria-current="page"], a[aria-expanded="true"]') : null;
      if (!link || !link.offsetWidth) { setBox(null); setGlide(false); return; }
      setBox({ x: link.offsetLeft, w: link.offsetWidth });
      if (nav.scrollWidth > nav.clientWidth) nav.scrollTo?.({ left: link.offsetLeft - (nav.clientWidth - link.offsetWidth) / 2, behavior: "auto" });     // on a phone the row scrolls: keep the chosen section in view
    };
    measure();
    const id = requestAnimationFrame(() => setGlide(true));                                     // appears in place the first time, glides after that
    const ro = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure); ro?.observe(nav);
    return () => { cancelAnimationFrame(id); ro?.disconnect(); };
  }, [active]);
  return <span ref={ref} aria-hidden="true" className="vkm-pill" data-on={box ? "" : undefined} data-glide={glide ? "" : undefined} style={box ? { width: box.w, transform: `translateX(${box.x}px)` } : undefined} />;
}

import { flushSync } from "react-dom";
import { EASE_OUT, motionAllowed } from "./env";

type ViewTransitionDocument = Document & { startViewTransition?: (update: () => void) => { ready: Promise<void>; finished: Promise<void> } };

/** Makes a change to the whole page (light to dark) spread out in a circle from the button that was pressed. Where the browser cannot, the change is simply made. */
export function spreadFrom(button: HTMLElement, change: () => void): void {
  const doc = document as ViewTransitionDocument, root = document.documentElement;
  if (!doc.startViewTransition || !motionAllowed()) { change(); return; }
  const r = button.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
  const reach = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
  root.setAttribute("data-vkm-spread", "");
  const t = doc.startViewTransition(() => flushSync(change));
  t.ready.then(() => root.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${reach}px at ${x}px ${y}px)`] }, { duration: 700, easing: EASE_OUT, pseudoElement: "::view-transition-new(root)" })).catch(() => {});
  t.finished.catch(() => {}).then(() => root.removeAttribute("data-vkm-spread"));
}

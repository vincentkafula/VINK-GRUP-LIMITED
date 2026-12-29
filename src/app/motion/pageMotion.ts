import { EASE_OUT, finePointer, motionAllowed } from "./env";

/**
 * Scroll reveals and entrances for the ~45 public pages, without editing each one.
 *
 * Every public page is a `fixed inset-0` element that scrolls. When one opens, this finds its natural blocks (headings, paragraphs, cards, images, tables),
 * holds back the ones that are not on screen yet, and eases them in as they are reached. Things to know:
 *   - Blocks are held with a data attribute, never a class or an inline style, so React's own rendering is never disturbed.
 *   - The motion is a one-off Web Animation of transform, opacity and clip-path only. Nothing is left on the element afterwards, so hover effects keep working
 *     and the layout never shifts.
 *   - Nothing can stay hidden: anything at or above the bottom edge is shown (also when it is jumped past), as is anything that gets the keyboard focus, and
 *     everything is shown for printing. With "reduce motion" nothing is held back in the first place.
 *   - Dashboards and pop-up dialogs are left alone.
 */
const HOLD = "data-m";
const PAGE = ".fixed.inset-0";
const LEAF = new Set(["H1", "H2", "H3", "H4", "H5", "H6", "P", "IMG", "PICTURE", "VIDEO", "BUTTON", "A", "UL", "OL", "DL", "TABLE", "FORM", "DETAILS", "FIGURE", "BLOCKQUOTE", "SPAN", "LABEL"]);
const SKIP = new Set(["STYLE", "SCRIPT", "NAV", "BR", "HR", "SVG", "INPUT", "SELECT", "TEXTAREA"]);
const MAX_ITEMS = 160;

const clear = (c: string) => c === "transparent" || /,\s*0\)$/.test(c) || /\/\s*0\)$/.test(c);

/** A card in a grid gets the light that follows the mouse; one that can be pressed also lifts (motion.css). Pages with card effects of their own keep theirs. */
function markCard(el: HTMLElement) {
  if (el.closest(".vi, .vl, footer, form") || el.querySelector("input, select, textarea")) return;
  const s = getComputedStyle(el);
  if (clear(s.backgroundColor) || parseFloat(s.borderTopWidth) === 0) return;
  el.setAttribute("data-m-card", el.matches("button, a") || el.querySelector("button, a") ? "press" : "");
}

/** The blocks of a page that move as one, in reading order. */
export function blocksOf(page: HTMLElement): HTMLElement[] {
  const out: HTMLElement[] = [], vh = window.innerHeight;
  const visit = (el: HTMLElement, depth: number) => {
    if (out.length >= MAX_ITEMS || SKIP.has(el.tagName.toUpperCase()) || el.getAttribute("aria-hidden") === "true" || el.hasAttribute("data-page-bar") || el.hasAttribute("data-dashboard") || el.getAttribute("role") === "tablist") return;
    const h = el.offsetHeight; if (!h) return;
    const s = getComputedStyle(el);
    if (s.position === "fixed" || s.position === "absolute" || s.position === "sticky") return;      // decoration, floating buttons and sticky bars stay put
    if (depth <= 2 && h <= 64 && el.offsetTop < 130 && el.querySelector("button, a")) return;          // the row of section links at the top of a page
    if (/auto|scroll/.test(s.overflowX) && el.scrollWidth > el.clientWidth + 1) { out.push(el); return; }      // a row that is swiped sideways moves as one, so nothing off its edge waits
    const kids = [...el.children] as HTMLElement[];
    if (s.display.includes("grid") && kids.length >= 3) { for (const k of kids) if (out.length < MAX_ITEMS && k.offsetHeight) { markCard(k); out.push(k); } return; }      // a grid of cards: each card on its own
    const card = parseFloat(s.borderTopLeftRadius) > 0 && (!clear(s.backgroundColor) || s.backgroundImage !== "none" || parseFloat(s.borderTopWidth) > 0);
    if (LEAF.has(el.tagName) || !kids.length || depth > 9 || h < 56 || (card && h < vh * 0.9)) { out.push(el); return; }
    for (const k of kids) visit(k, depth + 1);
  };
  for (const k of [...page.children] as HTMLElement[]) visit(k, 1);
  return out;
}

function enter(el: HTMLElement, order: number) {
  if (el.getAttribute(HOLD) !== "wait") return;
  el.removeAttribute(HOLD);
  const small = !finePointer() || window.innerWidth < 768;                  // shorter, quicker moves on phones and tablets
  const rise = small ? 14 : 26, delay = Math.min(order, small ? 4 : 9) * (small ? 40 : 60);
  const opts: KeyframeAnimationOptions = { duration: small ? 520 : 820, delay, easing: EASE_OUT, fill: "backwards" };
  if (/^H[12]$/.test(el.tagName)) el.animate([{ opacity: 0, transform: `translateY(${rise}px)`, clipPath: "inset(0 -4% 100% -4%)" }, { opacity: 1, clipPath: "inset(0 -4% -25% -4%)" }], opts);
  else if (el.tagName === "IMG" && el.offsetHeight > 120) el.animate([{ opacity: 0, transform: `translateY(${rise}px) scale(${small ? 0.98 : 0.95})` }, {}], { ...opts, duration: small ? 600 : 1050 });
  else el.animate([{ opacity: 0, transform: `translateY(${rise}px)` }, {}], opts);
}

const scrollerOf = (page: HTMLElement): HTMLElement => {
  const scrolls = (e: HTMLElement) => /auto|scroll/.test(getComputedStyle(e).overflowY) && e.clientHeight > window.innerHeight * 0.4;
  return scrolls(page) ? page : [...page.querySelectorAll<HTMLElement>(":scope > *, :scope > * > *")].find(scrolls) ?? page;
};

/** A full page of the site: covers the screen with its own solid background. A dimmed pop-up is not one, nor is a dashboard. */
function isPage(el: HTMLElement): boolean {
  if (!el.matches(PAGE) || el.closest("[data-dashboard]") || el.hasAttribute("data-state") || el.offsetWidth < window.innerWidth * 0.9) return false;
  const s = getComputedStyle(el);
  return !clear(s.backgroundColor) && !/,\s*0?\.\d+\)$|\/\s*0?\.\d+\)$/.test(s.backgroundColor) && s.justifyContent !== "center";
}

/** Which way a new page comes in: from the right when moving forward through Personal, Business, Corporate; from the left when moving back. */
let lastSection = -1;
function direction(): number {
  const links = [...document.querySelectorAll("[data-persistent-nav] nav a")], now = links.findIndex((a) => a.getAttribute("aria-current") === "page");
  const way = now < 0 || lastSection < 0 ? 0 : Math.sign(now - lastSection);
  lastSection = now; return way;
}

export function startPageMotion(): () => void {
  if (!motionAllowed()) return () => {};
  const watchers = new Map<HTMLElement, IntersectionObserver>();

  const watcherFor = (page: HTMLElement) => {
    let io = watchers.get(page);
    if (!io) {
      // The top margin is huge on purpose: a block that was jumped past (End key, "on this page" links) counts as reached.
      io = new IntersectionObserver((entries) => {
        const due = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top || a.boundingClientRect.left - b.boundingClientRect.left);
        due.forEach((e, i) => { io!.unobserve(e.target); enter(e.target as HTMLElement, i); });
      }, { root: scrollerOf(page), rootMargin: "100000px 0px 0px 0px" });
      watchers.set(page, io);
    }
    return io;
  };

  const hold = (page: HTMLElement, items: HTMLElement[]) => {
    const io = watcherFor(page);
    for (const el of items) if (!el.hasAttribute(HOLD) && !el.contains(document.activeElement)) { el.setAttribute(HOLD, "wait"); io.observe(el); }
  };

  const open = (page: HTMLElement) => {
    if (watchers.has(page) || !isPage(page)) return;
    page.setAttribute("data-m-page", "");
    const way = direction();
    page.animate([{ opacity: 0, transform: `translateX(${way * (finePointer() ? 56 : 28)}px)` }, {}], { duration: way ? 620 : 380, easing: way ? EASE_OUT : "ease-out" });
    // The page's red hero gets a slow drifting light (see motion.css). Only where it already clips and positions its content, so nothing can spill or move.
    const hero = [...page.querySelectorAll<HTMLElement>("header, section, div")].slice(0, 60).find((e) => e.offsetHeight > 170 && e.offsetWidth > window.innerWidth * 0.9 && getComputedStyle(e).backgroundColor === "rgb(200, 16, 46)");
    if (hero) { const s = getComputedStyle(hero); if (s.position === "relative" && s.overflowX !== "visible") hero.setAttribute("data-m-hero", ""); }
    hold(page, blocksOf(page));
    window.dispatchEvent(new Event("vkm:page"));
  };

  const scan = (root: ParentNode) => root.querySelectorAll<HTMLElement>(PAGE).forEach(open);

  const mo = new MutationObserver((records) => {
    for (const r of records) for (const n of r.addedNodes) {
      if (!(n instanceof HTMLElement) || !n.isConnected) continue;
      if (n.matches(PAGE)) open(n);
      scan(n);
      // A new block inside an open page: the next tab, the next step of an application, a product's details.
      const page = n.closest<HTMLElement>("[data-m-page]");
      if (page && page !== n && !n.matches(PAGE) && !n.closest(`[${HOLD}], footer, [role=listbox], [role=status], [role=alert]`) && n.offsetHeight >= 140) hold(page, blocksOf(n).length > 1 ? blocksOf(n) : [n]);
    }
    for (const [page, io] of watchers) if (!page.isConnected) { io.disconnect(); watchers.delete(page); }
  });

  const showAll = () => document.querySelectorAll(`[${HOLD}=wait]`).forEach((e) => e.removeAttribute(HOLD));
  const onFocus = (e: FocusEvent) => { const el = (e.target as HTMLElement | null)?.closest?.<HTMLElement>(`[${HOLD}=wait]`); if (el) enter(el, 0); };

  scan(document);
  mo.observe(document.body, { childList: true, subtree: true });
  document.addEventListener("focusin", onFocus); window.addEventListener("beforeprint", showAll);
  return () => {
    lastSection = -1; mo.disconnect(); watchers.forEach((io) => io.disconnect()); watchers.clear(); showAll();
    document.removeEventListener("focusin", onFocus); window.removeEventListener("beforeprint", showAll);
  };
}

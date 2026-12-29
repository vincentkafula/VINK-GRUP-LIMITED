// @vitest-environment jsdom
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { createRoot, type Root } from "react-dom/client";
import { act } from "react";
import { readFileSync } from "fs";
import { startPageMotion } from "./pageMotion";
import { CountUp, RevealWords } from ".";
import { HeroSection } from "../components/HeroSection";
import { publicPageIsOpen } from "../sitePages";

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
let root: Root, host: HTMLElement, reach: ((els: Element[]) => void) | null, options: IntersectionObserverInit | undefined, animate: ReturnType<typeof vi.fn>;
const setup = (reduce: boolean) => {
  vi.stubGlobal("matchMedia", (q: string) => ({ matches: q.includes("reduce") ? reduce : false, addEventListener() {}, removeEventListener() {} }));
  vi.stubGlobal("IntersectionObserver", class {
    constructor(cb: (e: unknown[]) => void, o?: IntersectionObserverInit) { options = o; reach = (els) => cb(els.map((target) => ({ target, isIntersecting: true, boundingClientRect: target.getBoundingClientRect() }))); }
    observe() {} unobserve() {} disconnect() {}
  });
  animate = vi.fn(); (Element.prototype as unknown as { animate: unknown }).animate = animate;
  vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(100); vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(window.innerWidth);
  host.innerHTML = `<div class="fixed inset-0" style="background-color: rgb(255,255,255)"><h2>Title</h2><p>Text</p><a href="#">Link</a></div>`;
};
const held = () => host.querySelectorAll("[data-m=wait]").length;
beforeEach(() => { host = document.createElement("div"); document.body.appendChild(host); });
afterEach(() => { host.remove(); vi.unstubAllGlobals(); vi.restoreAllMocks(); delete (Element.prototype as unknown as { animate?: unknown }).animate; });

describe("scroll reveals on the public pages", () => {
  it("hold a page's blocks back, then show each one as it is reached and leave nothing on it", () => {
    setup(false); const stop = startPageMotion();
    expect(held()).toBe(3);
    reach!([...host.querySelectorAll("[data-m=wait]")]); expect(held()).toBe(0); expect(animate).toHaveBeenCalled();
    expect(host.querySelector("h2")!.getAttribute("style")).toBeNull(); stop();
  });
  it("count everything down to the very bottom edge as reached, so the last line of a page can never stay hidden", () => {
    setup(false); const stop = startPageMotion(); const m = options!.rootMargin!.split(" ");
    expect(m[2]).toBe("0px"); expect(parseInt(m[0])).toBeGreaterThan(10000); stop();
  });
  it("hold nothing back with a reduced-motion setting", () => { setup(true); const stop = startPageMotion(); expect(held()).toBe(0); expect(animate).not.toHaveBeenCalled(); stop(); });
  it("show a block that gets the keyboard focus, and show everything when they stop", () => {
    setup(false); const stop = startPageMotion(); const a = host.querySelector("a")!;
    a.dispatchEvent(new FocusEvent("focusin", { bubbles: true })); expect(a.hasAttribute("data-m")).toBe(false); expect(held()).toBe(2);
    stop(); expect(held()).toBe(0);
  });
  it("leave dashboards alone", () => { setup(false); host.firstElementChild!.setAttribute("data-dashboard", ""); const stop = startPageMotion(); expect(held()).toBe(0); stop(); });
  it("run for the public pages and sign-in only", () => {
    expect(publicPageIsOpen({ showPersonalLanding: true })).toBe(true); expect(publicPageIsOpen({ showLogin: true })).toBe(true);
    expect(publicPageIsOpen({ showBanking: true })).toBe(false); expect(publicPageIsOpen({ showPersonalLanding: true, showManshya: true })).toBe(false); expect(publicPageIsOpen({})).toBe(false);
  });
});

describe("text and figures", () => {
  const render = (el: React.ReactElement) => { root = createRoot(host); act(() => root.render(el)); };
  afterEach(() => act(() => root.unmount()));
  it("keep the real words and values in the page", () => {
    render(<><h1><RevealWords text="All the benefits" /></h1><p><CountUp value="100+" /></p></>);
    expect(host.querySelector("h1")!.textContent).toBe("All the benefits"); expect(host.querySelector("p")!.textContent).toBe("100+");
  });
  it("the hero has one heading and shows one slide, with the others hidden from screen readers", () => {
    render(<HeroSection />);
    expect(host.querySelectorAll("h1")).toHaveLength(1); expect(host.querySelector("h1")!.getAttribute("aria-label")).toBe("Multi-ticketing validator.");
    expect(host.querySelectorAll(".vkm-slide")).toHaveLength(3); expect(host.querySelectorAll(".vkm-slide[aria-hidden=true]")).toHaveLength(2);
    act(() => { (host.querySelector('button[aria-label="Show slide 2 of 3"]') as HTMLElement).click(); });
    expect(host.querySelector("h1")!.getAttribute("aria-label")).toBe("All the benefits of Card, on your phone.");
  });
});

it("motion.css turns every animation off for people who reduce motion", () => {
  const css = readFileSync("src/styles/motion.css", "utf8"); const reduced = css.slice(css.lastIndexOf("@media (prefers-reduced-motion: reduce)"));
  expect(reduced).toContain('[class*="vkm-"]'); expect(reduced).toContain("animation: none !important");
});

describe("hero gestures and the theme change", () => {
  const h1 = () => host.querySelector("h1")!.getAttribute("aria-label");
  const touch = (type: string, x: number, y: number) => { const e = new Event(type, { bubbles: true }); Object.assign(e, { touches: [{ clientX: x, clientY: y }], changedTouches: [{ clientX: x, clientY: y }] }); act(() => { host.querySelector("section")!.dispatchEvent(e); }); };
  it("a sideways swipe or an arrow key changes the slide; scrolling down with a finger does not", () => {
    root = createRoot(host); act(() => root.render(<HeroSection />)); const first = h1();
    touch("touchstart", 200, 300); touch("touchend", 190, 100); expect(h1()).toBe(first);
    touch("touchstart", 300, 300); touch("touchend", 100, 310); expect(h1()).toBe("All the benefits of Card, on your phone.");
    act(() => { host.querySelector("section")!.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowLeft", bubbles: true })); }); expect(h1()).toBe(first);
    act(() => root.unmount());
  });
  it("the theme still changes where the browser cannot animate it", async () => {
    const { spreadFrom } = await import("./spread"); const change = vi.fn(); spreadFrom(document.createElement("button"), change); expect(change).toHaveBeenCalledTimes(1);
  });
});

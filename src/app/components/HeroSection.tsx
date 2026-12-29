import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import heroCardPhone from "../../imports/HeroCardPhone.webp";
import heroGlobalSim from "../../imports/HeroGlobalSim.webp";
import heroValidator from "../../imports/HeroValidator.webp";
import { BRAND } from "../brand";
import { startApplication } from "../services/startApplication";
import { RevealWords } from "../motion";

type Side = "left" | "right" | "bottom";
const FADE_DIR: Record<Side, string> = { left: "to right", right: "to left", bottom: "to top" };
/** Fade only the sides where the artwork is cut off by its own frame, so the cut dissolves into the hero. The rest of the picture stays whole and sharp. */
const edgeMask = (sides: Side[]) => (sides.length ? sides.map((d) => `linear-gradient(${FADE_DIR[d]}, transparent 0%, #000 14%)`).join(", ") : undefined);

// ─── Per-slide content ────────────────────────────────────────────────────────
const RAW_SLIDES = [
  {
    image:   heroCardPhone, width: 840, height: 677,
    cropped: [] as Side[],     // sides where the artwork itself runs off its frame
    eyebrow: "VINK Card — Now in Your Pocket",
    headline: ["All the benefits of Card,", "on your phone."],
    body: "Manage, track and enjoy exclusive benefits anytime, anywhere.",
    ctas: [
      { label: "Start Now",  style: { background: BRAND.crimsonHover, boxShadow: "0 6px 20px rgba(200,16,46,.4)" } },
      { label: "Learn more", style: { background: "rgba(255,255,255,.15)", backdropFilter: "blur(8px)", border: "1px solid rgba(255,255,255,.25)" } },
    ],
    trust: [
      { value: "24/7",  label: "Card access, anytime" },
      { value: "0",     label: "Hidden fees" },
      { value: "1-Tap", label: "Track every benefit" },
    ],
  },
  {
    image:   heroGlobalSim, width: 892, height: 628,
    cropped: [] as Side[],
    eyebrow: "VINK SIM — planned, launching June 2027",
    headline: ["All the benefits of SIM,", "on your phone."],
    body: "Stay connected anywhere in the world with reliable data, clear calls and seamless connectivity.",
    ctas: [
      { label: "Get Your SIM", style: { background: "#B91C1C", boxShadow: "0 6px 20px rgba(185,28,28,.4)" } },
      { label: "Learn More",    style: { background: "rgba(255,255,255,.15)", backdropFilter: "blur(8px)", border: "1px solid rgba(255,255,255,.25)" } },
    ],
    trust: [
      { value: "Global",   label: "Coverage planned" },
      { value: "4G/5G",   label: "Data (planned)" },
      { value: "Jun 2027", label: "Planned launch" },
    ],
  },
  {
    image:   heroValidator, width: 1536, height: 636,
    cropped: [] as Side[],
    wide: true,                                   // a wide, complete cut-out (validator + the five channels): shown whole, in a larger frame
    eyebrow: "VINK AFC — Today's Market Multi-ticketing Validator",
    headline: ["Multi-ticketing", "validator."],
    body: "Smarter, faster and cashless payments for a seamless travel experience — multi-channel, integrated in one system.",
    ctas: [
      { label: "Experience Smart Travel →", style: { background: "#ffffff", color: "#C8102E", boxShadow: "0 6px 20px rgba(0,0,0,.20)" } },
      { label: "See How It Works",          style: { background: "rgba(255,255,255,.15)", backdropFilter: "blur(8px)", border: "1px solid rgba(255,255,255,.25)" } },
    ],
    trust: [
      { value: "NFC",  label: "Card, QR & mobile payments" },
      { value: "R/T",  label: "Balance & GPS, in real time" },
      { value: "1",    label: "Card. Endless journeys." },
    ],
  },
];

// The ticketing validator (the tap-to-pay story that sits at the heart of the platform) leads; the card and SIM slides follow.
const SLIDES = [RAW_SLIDES[2], RAW_SLIDES[0], RAW_SLIDES[1]];

type Slide = (typeof RAW_SLIDES)[number];

/** `covered`: another page is open over the home page, so the slideshow waits. */
export function HeroSection({ onApplyClick, covered = false }: { onApplyClick?: () => void; covered?: boolean }) {
  const [{ current, last }, setSlide] = useState<{ current: number; last: number | null }>({ current: 0, last: null });     // last: the slide on its way out
  const [paused, setPaused] = useState(false);
  const [hold, setHold] = useState(false);          // hovering or keyboard focus inside the hero: stand still
  const reduced = typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  const [away, setAway] = useState(false);          // scrolled out of view: the slideshow and the background rest
  const box = useRef<HTMLElement>(null), touch = useRef<{ x: number; y: number } | null>(null);
  const waiting = paused || hold || covered || away;
  useEffect(() => {
    if (!box.current || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => setAway(!e.isIntersecting)); io.observe(box.current);
    return () => io.disconnect();
  }, []);

  const step = (by: number) => setSlide((s) => ({ current: (s.current + by + SLIDES.length) % SLIDES.length, last: s.current }));
  const forward = last === null || current === (last + 1) % SLIDES.length;      // the picture comes in from the side it was called from
  const goTo = (i: number) => setSlide((s) => (i === s.current ? s : { current: i, last: s.current }));

  return (
    <section ref={box} data-parallax data-away={away ? "" : undefined}
      onTouchStart={(e) => { const t = e.touches[0]; touch.current = { x: t.clientX, y: t.clientY }; }}
      onTouchEnd={(e) => { const a = touch.current, t = e.changedTouches[0]; touch.current = null; if (a && Math.abs(t.clientX - a.x) > 48 && Math.abs(t.clientX - a.x) > 1.6 * Math.abs(t.clientY - a.y)) step(t.clientX < a.x ? 1 : -1); }}
      onKeyDown={(e) => { if (e.key === "ArrowRight") step(1); else if (e.key === "ArrowLeft") step(-1); }}
      className="vkm-scene vkp-grain text-white overflow-hidden relative -mt-[var(--vk-header-h,65px)] pt-[var(--vk-header-h,65px)]" aria-roledescription="carousel" aria-label="Featured" onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)} onFocusCapture={() => setHold(true)} onBlurCapture={() => setHold(false)}
      style={{ background: "linear-gradient(135deg, #C8102E 0%, #A30D25 54%, #7F1D1D 100%)" }}>
      <div aria-hidden="true" className="absolute inset-0 pointer-events-none" style={{ background: "radial-gradient(60% 80% at 12% 0%, rgba(200,16,46,0.16), transparent 62%), radial-gradient(70% 95% at 100% 100%, rgba(200,16,46,0.22), transparent 62%), linear-gradient(120deg, transparent 35%, rgba(255,255,255,0.035) 100%)" }} />
      <div aria-hidden="true" className="vkp-mesh"><i /><i /><i /></div>
      <div aria-hidden="true" className="vkp-dots-on-red" />
      {/* Signature motif: concentric "tap" rings, evoking the NFC contactless gesture that is central to how VINK works. Two of them spread outward like a
          payment being read. Kept quiet: ambient texture, never a focal point competing with the headline or the product. */}
      <div className="absolute -right-24 top-1/2 -translate-y-1/2 w-[560px] h-[560px] pointer-events-none hidden md:block" aria-hidden="true">
        <div className="vkm-depth absolute inset-0" style={{ ["--depth" as string]: "-14px" }}>
          {[0, 1, 2, 3].map(i => (
            <div key={i} className="absolute inset-0 rounded-full" style={{ border: "1px solid rgba(255,255,255,0.18)", transform: `scale(${1 - i * 0.19})` }} />
          ))}
          {[0, 1].map(i => <div key={i} className="vkm-tap absolute inset-0 rounded-full" style={{ border: "1.5px solid rgba(255,255,255,0.6)", animationDelay: `${i * 3}s` }} />)}
        </div>
      </div>
      <div className="absolute top-0 right-0 w-96 h-96 rounded-full opacity-10 pointer-events-none"
        style={{ background: "radial-gradient(circle,#fff 0%,transparent 70%)", transform: "translate(30%,-30%)" }} />

      <div className="vkm-exit max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-10 md:pt-8 md:pb-12 lg:pt-10 lg:pb-14 relative z-10">
        <div className="vkm-stack pb-10">
          {SLIDES.map((slide, i) => (
            <HeroSlide key={i} slide={slide} state={i === current ? "is-active" : i === last ? "is-leaving" : ""} first={last === null} forward={forward} onApplyClick={onApplyClick} />
          ))}
        </div>

        {/* The slide buttons, below the picture so it is never covered. The current one fills as its time runs. */}
        <div className="absolute inset-x-0 bottom-10 z-20 flex items-center justify-center gap-1 md:bottom-12 md:left-1/2 lg:bottom-14">
          {SLIDES.map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => goTo(i)}
              aria-label={`Show slide ${i + 1} of ${SLIDES.length}`}
              aria-current={current === i ? "true" : undefined}
              className="flex h-8 items-center justify-center px-1.5"
            >
              <span className="block h-1.5 overflow-hidden rounded-full transition-all duration-500" style={{ width: current === i ? 34 : 8, background: current === i && !reduced ? "rgba(255,255,255,0.35)" : current === i ? "#ffffff" : "rgba(255,255,255,0.5)" }}>
                {current === i && !reduced && <span className="vkm-timer block h-full rounded-full bg-white" data-hold={waiting ? "" : undefined} onAnimationEnd={() => step(1)} />}
              </span>
            </button>
          ))}
          {!reduced && (
            <button type="button" onClick={() => setPaused((p) => !p)} aria-label={paused ? "Play the slideshow" : "Pause the slideshow"}
              className="ml-1 flex size-8 items-center justify-center rounded-full text-white/80 hover:bg-white/10 hover:text-white">
              {paused ? <Play className="size-3.5" aria-hidden="true" /> : <Pause className="size-3.5" aria-hidden="true" />}
            </button>
          )}
        </div>
      </div>

    </section>
  );
}

/** One slide. All slides are laid out in the same place (see .vkm-stack), which keeps the hero one height; only the active one can be seen, focused or read. */
function HeroSlide({ slide, state, first, forward, onApplyClick }: { slide: Slide; state: string; first: boolean; forward: boolean; onApplyClick?: () => void }) {
  const active = state === "is-active";
  const Heading = active ? "h1" : "p";
  const words = slide.headline[0].split(" ").length;
  return (
    <div aria-hidden={active ? undefined : true} style={{ ["--in" as string]: first ? "0.15s" : "0.3s", ["--dir" as string]: forward ? 1 : -1 }}
      className={`vkm-slide ${state} grid grid-cols-1 gap-8 items-center ${slide.wide ? "md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]" : "md:grid-cols-2"}`}>

      {/* ── Text side ── */}
      <div className="text-center md:text-left">
        <Heading aria-label={active ? slide.headline.join(" ") : undefined} className="text-3xl sm:text-4xl lg:text-5xl leading-[1.05] mb-3"
          style={{ fontFamily: "var(--font-display)", fontWeight: 600, letterSpacing: "-0.01em", textShadow: "0 2px 24px rgba(80,0,16,0.35)" }}>
          <RevealWords text={slide.headline[0]} /><br />
          <span className="relative inline-block">
            <span className="relative z-10"><RevealWords text={slide.headline[1]} from={words} /></span>
            <span aria-hidden="true" className="vkm-mark absolute bottom-1 left-0 w-full h-3 opacity-30 rounded" style={{ background: "#ffffff" }} />
          </span>
        </Heading>

        <p className="vkm-step text-white/90 text-sm sm:text-base mb-4 leading-relaxed max-w-md mx-auto md:mx-0">
          {slide.body}
        </p>

        {/* CTAs */}
        <div className="vkm-step flex flex-wrap justify-center md:justify-start gap-3 mb-5" style={{ ["--n" as string]: 1 }}>
          {slide.ctas.map((cta, i) => (
            <button key={i} type="button" data-magnetic
              onClick={cta.label === "Start Now" ? startApplication : onApplyClick}
              className={"inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold transition-all duration-300 ease-out hover:scale-[1.03] hover:-translate-y-0.5 active:scale-95 shadow-lg " + (i === 0 ? "vkp-cta-light text-[#C8102E]" : "text-white")}
              style={{ letterSpacing: "0.01em", ...(i === 0 ? { background: "linear-gradient(180deg,#ffffff,#f3f3f6)", boxShadow: "0 14px 30px -10px rgba(60,0,12,.55), inset 0 1px 0 #fff" } : { background: "rgba(255,255,255,.12)", border: "1px solid rgba(255,255,255,.3)", color: "#ffffff", backdropFilter: "blur(10px)", WebkitBackdropFilter: "blur(10px)" }) }}>
              {cta.label}
            </button>
          ))}
        </div>

        {/* Trust stats */}
        <div className="vkm-step vkp-glass-dark inline-flex max-w-full justify-center md:justify-start rounded-2xl px-2 py-2 sm:px-3" style={{ ["--n" as string]: 2, border: "1px solid rgba(255,255,255,0.14)", boxShadow: "0 18px 48px rgba(0,0,0,0.22), inset 0 1px 0 rgba(255,255,255,0.08)" }}>
          {slide.trust.map((t, i) => (
            <div key={i} className={"text-center md:text-left px-4 sm:px-5 " + (i > 0 ? "border-l border-white/20" : "")}>
              <p className="text-xl" style={{ color: "#ffffff", fontFamily: "var(--font-mono)", fontWeight: 700 }}>{t.value}</p>
              <p className="text-white/90 text-xs font-medium mt-0.5">{t.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* ── Image side: arrives, then floats, and leans with the pointer ── */}
      <div className="relative flex flex-col items-center md:items-end">
        <div className="absolute inset-0 rounded-full opacity-30 blur-3xl pointer-events-none"
          style={{ background: "radial-gradient(circle,#ffffff,transparent 70%)" }} />
        <div aria-hidden="true" className="absolute bottom-0 left-[12%] right-[12%] h-8 rounded-[50%] bg-black/40 blur-2xl pointer-events-none" />
        <div className="vkm-art relative z-10 flex w-full justify-center md:justify-end">
          <div className={"vkm-depth w-full " + (slide.wide ? "max-w-3xl" : "max-w-xs sm:max-w-sm md:max-w-md")} style={{ ["--depth" as string]: "16px" }}>
            <img
              src={slide.image} width={slide.width} height={slide.height}
              alt={slide.wide ? "The VINK multi-ticketing validator reading a tapped card, with its five channels: NFC card payment, QR-code, balance inquiry, segmented charge and GPS location." : slide.eyebrow}
              className={"w-full object-contain drop-shadow-[0_28px_40px_rgba(70,0,14,0.45)] vkp-float " + (slide.wide ? "max-h-[400px]" : "max-h-[340px] md:max-h-[400px]")}
              draggable={false} decoding="async"
              style={{
                maskImage: edgeMask(slide.cropped),
                WebkitMaskImage: edgeMask(slide.cropped),
                maskComposite: "intersect",
                WebkitMaskComposite: "source-in",
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

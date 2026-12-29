import { memo, useState } from "react";
import { ArrowRight, ShieldCheck, Headphones, Sparkles, Flame, Crown, Gift, Globe, Smartphone, Banknote, ArrowLeftRight, Plane, BadgePercent, TrendingDown } from "lucide-react";
import vinkGoldFeatureCard from "../../imports/VinkGoldFeatureCard.webp";
import { Card3DViewer } from "./Card3DViewer";
import type { PremiumIcon } from "./PremiumIcon";
import { ZoomImage } from "./ZoomImage";
import { spot } from "./premiumFx";
import { useReveal } from "./useReveal";
import { CountUp } from "../motion";

interface Benefit { icon: React.ComponentProps<typeof PremiumIcon>["icon"]; title: string; desc: string; featured: boolean }

// Three benefits on each side of the card, so the card is the centre of the section.
const BENEFITS: Benefit[] = [
  { icon: Gift, title: "Rewards", desc: "Earn points on every spend and redeem for exciting rewards and offers.", featured: false },
  { icon: Banknote, title: "Cash Back", desc: "Get real cash back on your purchases and save more every day.", featured: true },
  { icon: ArrowLeftRight, title: "Balance Transfer", desc: "Transfer your balance easily and pay off debt faster.", featured: false },
  { icon: Plane, title: "Travel", desc: "Exclusive travel benefits, airport lounge access, and more.", featured: false },
  { icon: BadgePercent, title: "Zero Percent", desc: "Enjoy 0% interest on eligible purchases for a limited time.", featured: false },
  { icon: TrendingDown, title: "Low Interest", desc: "Competitive interest rates that help you save more.", featured: false },
];

const STATS = [
  { Icon: Crown, value: "5X", label: "Points on dining & entertainment" },
  { Icon: Gift, value: "100+", label: "Partner brands and offers" },
  { Icon: Globe, value: "0", label: "Foreign transaction fees" },
  { Icon: Smartphone, value: "24/7", label: "Dedicated customer support" },
];

function BenefitCard({ b, index }: { b: Benefit; index: number }) {
  const Icon = b.icon;
  return (
    <div {...spot} className={`group vkp-spot flex h-full flex-col p-3 ${b.featured ? "vkp-spot-hot" : ""}`}>
      <div className="mb-1.5 flex items-center gap-2.5">
        <span aria-hidden="true" className={`size-8 shrink-0 rounded-lg ${b.featured ? "vkp-tile-glass inline-flex items-center justify-center" : "vkp-tile"}`}>
          <Icon aria-hidden className="size-4 transition-transform duration-300 group-hover:scale-110" strokeWidth={1.6} />
        </span>
        <p className={`text-[15px] font-bold leading-tight ${b.featured ? "text-white" : "text-ink"}`}>{b.title}</p>
        <span aria-hidden="true" className={`ml-auto self-start text-[11px] font-bold tracking-[0.2em] ${b.featured ? "text-white/90" : "text-ink-3"}`} style={{ fontFamily: "var(--font-mono)" }}>{String(index + 1).padStart(2, "0")}</span>
      </div>
      <p className={`mb-2 text-[12px] leading-[1.35] ${b.featured ? "text-white" : "text-ink-2"}`}>{b.desc}</p>
      <div className="mt-auto flex flex-wrap items-center justify-between gap-2">
        <span aria-hidden="true" className={`flex size-6 items-center justify-center rounded-full transition-all duration-300 group-hover:translate-x-0.5 ${b.featured ? "bg-white text-brand" : "bg-rose text-[color:var(--vk-crimson-text)] group-hover:bg-brand group-hover:text-white"}`}>
          <ArrowRight className="size-3.5" />
        </span>
        {b.featured && (
          <span className="flex items-center gap-1 rounded-full bg-white px-2 py-0.5 text-[10.5px] font-bold" style={{ color: "var(--vk-brand)" }}>
            <Flame className="size-3" aria-hidden="true" />Most Popular
          </span>
        )}
      </div>
    </div>
  );
}

export const FeaturesSection = memo(function FeaturesSection({ onExploreAll }: { onExploreAll?: () => void }) {
  const [showCardViewer, setShowCardViewer] = useState(false);
  const rHead = useReveal(), rCard = useReveal(60), rGrid = useReveal(140), rFig = useReveal(100);
  return (
    <section className="vkp-ivory relative vkm-scene overflow-hidden py-5 sm:py-6 lg:py-6">
      <div aria-hidden="true" className="vkp-dots" />
      <div aria-hidden="true" className="vkp-glow left-1/2 top-0 h-[26rem] w-[44rem] max-w-full -translate-x-1/2 opacity-10" style={{ background: "var(--vk-brand)" }} />
      <div aria-hidden="true" className="vkp-glow vkm-drift -left-32 bottom-0 h-80 w-80" style={{ background: "var(--vk-glow-rose)" }} />
      <div className="relative z-[1] mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Heading: centred and large */}
        <div ref={rHead.ref} style={rHead.style} className={"vkm-stagger mx-auto max-w-4xl text-center " + rHead.className}>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <span className="inline-block rounded-full bg-rose px-3 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-[color:var(--vk-crimson-text)]">More Than a Card</span>
            <p className="vkp-glass-dark inline-block rounded-full px-3 py-1 text-xs font-medium text-ink-2">Planned benefits, available at our June 2027 launch.</p>
          </div>
          <h2 className="font-display mt-3 text-3xl font-semibold leading-[1.05] tracking-[-0.028em] text-ink sm:text-4xl lg:text-[2.5rem]">
            Designed for the way <span className="vkp-gradient-text">you</span> live
          </h2>
          <p className="mx-auto mt-2 max-w-2xl text-sm leading-relaxed text-ink-2">
            Unlock a world of exclusive benefits that reward your everyday and elevate every moment.
          </p>
        </div>

        {/* The card on the left; the six benefits, small and close together, on the right */}
        <div className="mt-4 grid items-center gap-4 lg:mt-5 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-6">
          {/* The card, on the left */}
          <div ref={rCard.ref} style={rCard.style} className={"order-1 " + rCard.className}>
            <div data-tilt="7" className="relative mx-auto max-w-[21rem] py-3">
              <div aria-hidden="true" className="absolute inset-0 m-auto aspect-square w-[120%] rounded-full opacity-70" style={{ background: "radial-gradient(circle,rgba(200,16,46,0.2),transparent 62%)" }} />
              <div aria-hidden="true" className="absolute inset-0 m-auto aspect-square w-[108%] animate-[spin_70s_linear_infinite] rounded-full border border-dashed border-hair motion-reduce:animate-none" />
              <div aria-hidden="true" className="absolute inset-0 m-auto aspect-square w-[86%] animate-[spin_55s_linear_infinite_reverse] rounded-full border border-hair motion-reduce:animate-none" />
              <div aria-hidden="true" className="absolute -bottom-1 left-10 right-10 h-8 rounded-[50%] bg-[#0b1020]/30 blur-2xl" />
              <div className="vkm-turn">
              <button type="button" onClick={() => setShowCardViewer(true)} aria-label="View the VINK Visa Signature card in 3D" className="vkp-float relative block w-full rounded-2xl">
                {/* Rolling the mouse over the card magnifies the part under it; a tap or a click opens it in 3D */}
                <span className="relative block rounded-[1.2rem] p-[2px]" style={{ background: "linear-gradient(135deg,#ffffff,rgba(200,16,46,0.55) 42%,rgba(255,255,255,0.4))", boxShadow: "0 36px 60px -28px rgba(11,16,32,0.45), 0 0 56px -12px rgba(200,16,46,0.35)" }}>
                  <span className="relative block aspect-[640/404] w-full overflow-hidden rounded-2xl">
                    <ZoomImage src={vinkGoldFeatureCard} alt="VINK Visa Signature card" zoom={2.2} className="h-full w-full object-cover" />
                    <span aria-hidden="true" className="vkm-light" />
                  </span>
                </span>
              </button>
              </div>

              <div className="vkp-glass-dark absolute -top-3 right-0 flex items-center gap-2 rounded-xl px-3 py-2 shadow-lg sm:-right-10">
                <span aria-hidden="true" className="vkp-tile size-7 rounded-lg"><Headphones className="size-3.5" /></span>
                <span className="text-xs font-bold leading-tight text-ink">24/7<br />Support</span>
              </div>
              <div className="vkp-glass-dark absolute -left-1 bottom-10 flex items-center gap-2 rounded-xl px-3 py-2 shadow-lg sm:-left-10">
                <span aria-hidden="true" className="vkp-tile size-7 rounded-lg"><ShieldCheck className="size-3.5" /></span>
                <span className="text-xs font-bold leading-tight text-ink">Secure<br />Transactions</span>
              </div>
              <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-white px-4 py-2 shadow-lg">
                <span className="inline-flex items-center gap-1 text-xs font-bold" style={{ color: "#0b1020" }}><Sparkles className="size-3 text-brand" aria-hidden="true" />Smart. Simple. Smarter.</span>
              </div>
            </div>
            <p className="mt-4 hidden text-center text-xs font-medium text-ink-2 [@media(hover:hover)]:block">Roll over image to zoom in · click the card to open it</p>
            <p className="mt-4 text-center text-xs font-medium text-ink-2 [@media(hover:hover)]:hidden">Tap the card to see it in 3D</p>
          </div>

          <div ref={rGrid.ref} className={"vkm-stagger order-2 grid grid-cols-2 gap-2 md:grid-cols-3 " + rGrid.className}>
            {BENEFITS.map((b, i) => <BenefitCard key={b.title} b={b} index={i} />)}
          </div>
        </div>

        {/* Figures */}
        <div ref={rFig.ref} style={rFig.style} className={"mt-3 lg:mt-4 " + rFig.className}>
          <div aria-hidden="true" className="vkp-hairline" />
          <div className="grid grid-cols-2 gap-x-6 gap-y-4 py-2 lg:grid-cols-4 lg:gap-0">
            {STATS.map((s, i) => (
              <div key={s.label} className={`group flex flex-col items-center px-3 text-center lg:flex-row lg:justify-center lg:gap-3 lg:text-left ${i > 0 ? "lg:border-l lg:border-hair" : ""}`}>
                <span aria-hidden="true" className="vkp-tile-glass mb-2 inline-flex size-8 shrink-0 items-center justify-center rounded-xl lg:mb-0"><s.Icon aria-hidden className="size-4 transition-transform duration-300 group-hover:scale-110" strokeWidth={1.6} /></span>
                <div>
                  <p className="vkp-figure text-2xl leading-none sm:text-3xl"><CountUp value={s.value} /></p>
                  <p className="mt-1 max-w-[15rem] text-[13px] leading-snug text-ink-2">{s.label}</p>
                </div>
              </div>
            ))}
          </div>
          <div aria-hidden="true" className="vkp-hairline" />
        </div>

        {onExploreAll && (
          <div className="mt-3 text-center">
            <button onClick={onExploreAll} className="cursor-pointer border-none bg-transparent text-sm font-semibold text-[color:var(--vk-crimson-text)] hover:underline">
              Explore All Features →
            </button>
          </div>
        )}
      </div>

      <Card3DViewer isOpen={showCardViewer} onClose={() => setShowCardViewer(false)} image={vinkGoldFeatureCard} name="VINK Visa Signature" />
    </section>
  );
});

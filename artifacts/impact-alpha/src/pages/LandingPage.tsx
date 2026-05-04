import { useEffect, useRef, useState, RefObject } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Search, Calculator, TrendingUp, AlertTriangle, Zap } from "lucide-react";

function useInView(threshold = 0.15): [RefObject<HTMLDivElement>, boolean] {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVisible(true); }, { threshold });
    obs.observe(el);
    return () => obs.disconnect();
  }, [threshold]);
  return [ref, visible];
}

function useCountUp(target: number, active: boolean, duration = 1400, decimals = 0) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (!active) return;
    let start = 0;
    const end = target;
    const steps = duration / 16;
    const inc = end / steps;
    const t = setInterval(() => {
      start += inc;
      if (start >= end) { setVal(end); clearInterval(t); }
      else setVal(parseFloat(start.toFixed(decimals)));
    }, 16);
    return () => clearInterval(t);
  }, [active, target, duration, decimals]);
  return val;
}

/* ─── Hero Section ─────────────────────────────────────────────────── */
function HeroSection() {
  const [loaded, setLoaded] = useState(false);
  useEffect(() => { const t = setTimeout(() => setLoaded(true), 80); return () => clearTimeout(t); }, []);
  const multiplier = useCountUp(100, loaded, 2400);

  return (
    <section className="relative min-h-[94svh] flex items-center justify-center overflow-hidden bg-[#0c0c0c]" data-testid="hero">
      <div className="absolute inset-0" style={{
        backgroundImage: "radial-gradient(ellipse at 50% 60%, rgba(201,168,76,0.06) 0%, transparent 65%)"
      }} />
      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#c9a84c]/20 to-transparent" />

      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 text-center">
        <div className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#282828] text-[rgba(240,237,232,0.4)] text-xs uppercase tracking-widest mb-12 transition-all duration-500 ${loaded ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"}`}>
          <span className="w-1.5 h-1.5 rounded-full bg-[#c9a84c]" />
          Evidence-Based Giving
        </div>

        <div className={`mb-4 transition-all duration-700 delay-100 ${loaded ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}>
          <div
            className="font-display leading-none tracking-tighter tabular-nums"
            style={{
              fontSize: "clamp(5.5rem,20vw,15rem)",
              color: "#c9a84c",
              fontStyle: "italic"
            }}
          >
            {Math.round(multiplier)}<span>×</span>
          </div>
        </div>

        <h1 className={`font-display text-[#f0ede8] leading-tight mb-5 transition-all duration-700 delay-200 ${loaded ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"}`}
          style={{ fontSize: "clamp(1.8rem,4.5vw,3.2rem)" }}>
          The best charities are that much better.
        </h1>

        <p className={`text-[rgba(240,237,232,0.55)] text-lg sm:text-xl max-w-2xl mx-auto leading-relaxed transition-all duration-700 delay-300 ${loaded ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"}`}>
          Most donors think the gap is <span className="text-[#f0ede8] font-medium">1.5×</span>.
          The real difference is staggering — ImpactAlpha shows you exactly where your money does the most good.
        </p>

        <div className={`mt-10 flex flex-col sm:flex-row gap-3 justify-center transition-all duration-700 delay-400 ${loaded ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"}`}>
          <Link
            to="/explore"
            data-testid="hero-cta-explore"
            className="btn-pill btn-pill-dark group gap-2.5 px-8 py-4 text-base"
          >
            Explore Charities
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
          <Link
            to="/allocator"
            data-testid="hero-cta-allocator"
            className="btn-pill btn-pill-outline gap-2 px-8 py-4 text-base"
          >
            Build My Portfolio
          </Link>
        </div>

        <div className={`mt-20 flex flex-col items-center gap-2 text-[rgba(240,237,232,0.3)] transition-all duration-700 delay-600 ${loaded ? "opacity-100" : "opacity-0"}`}>
          <span className="text-xs tracking-wider uppercase">Scroll to see the gap</span>
          <div className="w-px h-8 bg-gradient-to-b from-[rgba(240,237,232,0.3)] to-transparent" />
        </div>
      </div>
    </section>
  );
}

/* ─── Dollar Race ───────────────────────────────────────────────────── */
const RACE_CHARITIES = [
  {
    name: "Wounded Warrior",
    category: "Veterans",
    programPct: 62,
    sroiValue: 0,
    sroiLabel: "<1×",
    outcome: "Overhead dwarfs the mission",
    barColor: "#e05252",
    badgeClass: "sroi-badge-red",
  },
  {
    name: "Average US Charity",
    category: "Sector Benchmark",
    programPct: 46,
    sroiValue: 1,
    sroiLabel: "1×",
    outcome: "Baseline — most charities never beat this",
    barColor: "#383838",
    badgeClass: "sroi-badge-neutral",
  },
  {
    name: "Helen Keller Intl",
    category: "Global Health",
    programPct: 85,
    sroiValue: 42,
    sroiLabel: "42×",
    outcome: "Vitamin A for 100 children — 24% mortality cut",
    barColor: "#4caf82",
    badgeClass: "sroi-badge-mid",
  },
  {
    name: "Against Malaria Fdn",
    category: "Global Health",
    programPct: 91,
    sroiValue: 27,
    sroiLabel: "27×",
    outcome: "20 bed nets — 40 people protected for 2 years",
    barColor: "#c9a84c",
    badgeClass: "sroi-badge",
  },
] as const;

function RaceBar({
  charity,
  visible,
  index,
}: {
  charity: (typeof RACE_CHARITIES)[number];
  visible: boolean;
  index: number;
}) {
  const sroiNum = useCountUp(charity.sroiValue, visible, 1200 + index * 200);

  return (
    <div
      className={`flex flex-col transition-all duration-700 ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-12"}`}
      style={{ transitionDelay: `${index * 150}ms` }}
    >
      <div className="text-center mb-4">
        <div className={`inline-block px-3 py-1.5 rounded-xl text-xl sm:text-2xl ${charity.badgeClass}`}>
          {charity.sroiValue === 0 ? "<1×" : `${visible ? Math.round(sroiNum) : 0}×`}
        </div>
        <p className="text-[10px] text-[rgba(240,237,232,0.3)] font-medium uppercase tracking-wider mt-1.5">SROI</p>
      </div>

      <div className="relative bg-[#181818] rounded-2xl border border-[#282828] overflow-hidden" style={{ height: "260px" }}>
        <div className="absolute top-0 left-0 right-0 flex items-center justify-center"
          style={{ height: `${100 - charity.programPct}%` }}>
          <span className="text-[10px] font-medium text-[rgba(240,237,232,0.3)]">
            {100 - charity.programPct}% overhead
          </span>
        </div>
        <div
          className="absolute bottom-0 left-0 right-0 rounded-t-xl transition-all ease-out flex items-end justify-center pb-3"
          style={{
            height: visible ? `${charity.programPct}%` : "0%",
            backgroundColor: charity.barColor,
            transitionDuration: `${1200 + index * 200}ms`,
            transitionDelay: `${index * 150}ms`,
          }}
        >
          <span className="text-[#0c0c0c] text-sm font-bold">{charity.programPct}%</span>
        </div>
        <div className="absolute left-0 right-0 border-t border-dashed border-[#282828]"
          style={{ bottom: `${charity.programPct}%` }} />
      </div>

      <div className="mt-4 text-center">
        <p className="text-[#f0ede8] font-medium text-sm leading-tight">{charity.name}</p>
        <p className="text-[rgba(240,237,232,0.35)] text-xs mt-0.5">{charity.category}</p>
        <p className="text-[rgba(240,237,232,0.5)] text-xs mt-2 leading-snug">{charity.outcome}</p>
      </div>
    </div>
  );
}

function DollarRaceSection() {
  const [ref, visible] = useInView(0.2);

  return (
    <section ref={ref} className="py-28 bg-[#0c0c0c] border-t border-[#282828]" data-testid="dollar-race">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className={`max-w-2xl mb-16 transition-all duration-700 ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}>
          <p className="text-[#c9a84c] text-xs font-medium uppercase tracking-widest mb-4">The Impact Gap</p>
          <h2 className="font-display text-[#f0ede8] leading-tight mb-4" style={{ fontSize: "clamp(2.2rem,5vw,3.5rem)" }}>
            Where does your $100 <em>actually</em> go?
          </h2>
          <p className="text-[rgba(240,237,232,0.5)] text-lg leading-relaxed">
            Watch how the same donation produces wildly different outcomes depending on which charity you choose.
          </p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 items-end mb-12">
          {RACE_CHARITIES.map((c, i) => (
            <RaceBar key={c.name} charity={c} visible={visible} index={i} />
          ))}
        </div>

        <div className={`flex flex-wrap items-center gap-6 text-xs text-[rgba(240,237,232,0.3)] border-t border-[#282828] pt-6 transition-all duration-700 delay-700 ${visible ? "opacity-100" : "opacity-0"}`}>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded bg-[#c9a84c]" />
            <span>Programs (reaches beneficiaries)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded bg-[#282828]" />
            <span>Overhead (admin, fundraising)</span>
          </div>
          <div className="ml-auto text-[rgba(240,237,232,0.4)]">
            SROI = Social Return on Investment vs. sector average
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─── How It Works ──────────────────────────────────────────────────── */
function HowItWorksSection() {
  const [ref, visible] = useInView();
  const steps = [
    {
      icon: <Search className="w-5 h-5" />,
      step: "01",
      title: "Browse with real data",
      desc: "Explore 38 charities with actual cost-per-outcome data — not vague mission statements. See exactly what $100 buys.",
    },
    {
      icon: <Calculator className="w-5 h-5" />,
      step: "02",
      title: "Build your portfolio",
      desc: "Pick your cause areas or let us surprise you. Our algorithm allocates your gift to maximize outcomes per dollar.",
    },
    {
      icon: <TrendingUp className="w-5 h-5" />,
      step: "03",
      title: "See your impact",
      desc: "Get a shareable breakdown showing exactly what your donation achieves — lives saved, children helped, forests protected.",
    },
  ];

  return (
    <section ref={ref} className="py-24 bg-[#0c0c0c] border-t border-[#282828]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className={`text-center mb-16 transition-all duration-700 ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}>
          <p className="text-[#c9a84c] text-xs font-medium uppercase tracking-widest mb-4">How It Works</p>
          <h2 className="font-display text-[#f0ede8]" style={{ fontSize: "clamp(2rem,5vw,3.5rem)" }}>
            Three steps to giving <em>smarter</em>
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {steps.map((s, i) => (
            <div
              key={s.step}
              className={`relative p-8 rounded-2xl ia-card ia-card-hover transition-all duration-700 ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}
              style={{ transitionDelay: `${i * 120}ms` }}
            >
              <div className="absolute top-6 right-6 font-display text-5xl text-[#282828] leading-none select-none" style={{ fontStyle: "italic" }}>
                {s.step}
              </div>
              <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-6 bg-[rgba(201,168,76,0.1)] border border-[rgba(201,168,76,0.2)] text-[#c9a84c]">
                {s.icon}
              </div>
              <h3 className="font-display text-xl text-[#f0ede8] mb-3">{s.title}</h3>
              <p className="text-[rgba(240,237,232,0.5)] text-sm leading-relaxed">{s.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── Stats ─────────────────────────────────────────────────────────── */
function StatsSection() {
  const [ref, visible] = useInView();
  const stat1 = useCountUp(5500, visible, 1500);
  const stat2 = useCountUp(147000, visible, 2000);
  const stat3 = useCountUp(100, visible, 1800);

  return (
    <section ref={ref} className="py-24 bg-[#0c0c0c] border-t border-[#282828]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 sm:gap-16">
          {[
            {
              val: `$${visible ? Math.round(stat1).toLocaleString() : "0"}`,
              label: "cost per life saved at top charities",
              sub: "Against Malaria Foundation",
              color: "#c9a84c",
            },
            {
              val: `$${visible ? Math.round(stat2).toLocaleString() : "0"}`,
              label: "cost per life at the average large charity",
              sub: "Sector median estimate",
              color: "#e05252",
            },
            {
              val: `${visible ? Math.round(stat3) : "0"}×`,
              label: "more effective — same dollar",
              sub: "The ImpactAlpha gap",
              color: "#c9a84c",
            },
          ].map((s, i) => (
            <div
              key={i}
              className={`text-center transition-all duration-700 ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}
              style={{ transitionDelay: `${i * 150}ms` }}
            >
              <div
                className="font-display tabular-nums mb-3"
                style={{ color: s.color, fontSize: "clamp(2.5rem,6vw,4rem)", fontStyle: "italic" }}
              >
                {s.val}
              </div>
              <p className="text-[#f0ede8] font-medium text-sm mb-1">{s.label}</p>
              <p className="text-[rgba(240,237,232,0.35)] text-xs">{s.sub}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── Hall Section ──────────────────────────────────────────────────── */
const FAME_LIST = [
  { name: "Against Malaria Foundation", sroi: "27×", pct: "91%", cost: "$5,500/life", outcome: "20 bed nets — protecting 40 people for 2 years" },
  { name: "Evidence Action", sroi: "100×", pct: "80%", cost: "$1.40/child", outcome: "Deworms 71 children — boosts lifetime earnings 20%" },
  { name: "Helen Keller International", sroi: "42×", pct: "85%", cost: "$3,500/life", outcome: "Vitamin A for 100 children — reduces mortality 24%" },
];

const SHAME_LIST = [
  { name: "Susan G. Komen", pct: "57%", sroi: "<1×", issue: "43% overhead on $900M raised" },
  { name: "Wounded Warrior Project", pct: "62%", sroi: "<1×", issue: "38% overhead — $142M on admin" },
  { name: "Red Cross", pct: "68%", sroi: "1×", issue: "32% overhead, unclear outcome data" },
];

function HallSection() {
  const [ref, visible] = useInView();

  return (
    <section ref={ref} className="py-24 bg-[#0c0c0c] border-t border-[#282828]" data-testid="hall-section">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className={`text-center mb-16 transition-all duration-700 ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"}`}>
          <h2 className="font-display text-[#f0ede8] mb-4" style={{ fontSize: "clamp(2rem,5vw,3.5rem)" }}>
            The charities you know<br />
            <em style={{ color: "#e05252" }}>aren't always the best.</em>
          </h2>
          <p className="text-[rgba(240,237,232,0.5)] text-lg max-w-xl mx-auto leading-relaxed">
            Brand recognition ≠ effectiveness. The data tells a different story.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className={`transition-all duration-700 delay-100 ${visible ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-8"}`}>
            <div className="flex items-center gap-2 mb-5">
              <AlertTriangle className="w-4 h-4 text-[#e05252]" />
              <span className="text-[#e05252] text-xs font-medium uppercase tracking-wider">Low Impact</span>
            </div>
            <div className="space-y-3">
              {SHAME_LIST.map((item, i) => (
                <div
                  key={item.name}
                  className="p-5 rounded-2xl bg-[#181818] border border-[rgba(224,82,82,0.15)]"
                  data-testid={`shame-card-${i}`}
                >
                  <div className="flex items-start justify-between gap-4 mb-3">
                    <div>
                      <p className="font-medium text-[#f0ede8] text-sm">{item.name}</p>
                      <p className="text-[rgba(240,237,232,0.4)] text-xs mt-0.5">{item.issue}</p>
                    </div>
                    <span className="shrink-0 px-2.5 py-1 rounded-lg text-sm sroi-badge-red">{item.sroi}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <span className="text-[rgba(240,237,232,0.3)]">Programs</span>
                    <div className="flex-1 h-1.5 ia-bar-track">
                      <div
                        className="h-full rounded-full bg-[#e05252] transition-all duration-1000"
                        style={{ width: visible ? item.pct : "0%", transitionDelay: `${i * 100 + 200}ms` }}
                      />
                    </div>
                    <span className="text-[#e05252] font-medium">{item.pct}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className={`transition-all duration-700 delay-200 ${visible ? "opacity-100 translate-x-0" : "opacity-0 translate-x-8"}`}>
            <div className="flex items-center gap-2 mb-5">
              <Zap className="w-4 h-4 text-[#c9a84c]" />
              <span className="text-[#c9a84c] text-xs font-medium uppercase tracking-wider">Exceptional Impact</span>
            </div>
            <div className="space-y-3">
              {FAME_LIST.map((item, i) => (
                <div
                  key={item.name}
                  className="p-5 rounded-2xl bg-[#181818] border border-[rgba(201,168,76,0.2)]"
                  data-testid={`fame-card-${i}`}
                >
                  <div className="flex items-start justify-between gap-4 mb-3">
                    <div>
                      <p className="font-medium text-[#f0ede8] text-sm">{item.name}</p>
                      <p className="text-[rgba(240,237,232,0.4)] text-xs mt-0.5">{item.outcome}</p>
                    </div>
                    <span className="shrink-0 px-2.5 py-1 rounded-lg text-sm sroi-badge">{item.sroi}</span>
                  </div>
                  <div className="flex items-center gap-4 text-xs mb-2.5">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[rgba(240,237,232,0.3)]">Programs</span>
                      <span className="text-[#c9a84c] font-medium">{item.pct}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[rgba(240,237,232,0.3)]">Cost</span>
                      <span className="text-[#c9a84c] font-medium">{item.cost}</span>
                    </div>
                  </div>
                  <div className="h-1.5 ia-bar-track">
                    <div
                      className="h-full rounded-full bg-[#c9a84c] transition-all duration-1000"
                      style={{ width: visible ? item.pct : "0%", transitionDelay: `${i * 100 + 300}ms` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─── CTA ────────────────────────────────────────────────────────────── */
function CTASection() {
  const [ref, visible] = useInView();

  return (
    <section ref={ref} className="py-32 bg-[#0c0c0c] border-t border-[#282828]">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center">
        <div className={`transition-all duration-700 ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}>
          <h2 className="font-display text-[#f0ede8] mb-6 leading-tight" style={{ fontSize: "clamp(2.5rem,6vw,4.5rem)" }}>
            Make every dollar<br /><em style={{ color: "#c9a84c" }}>count for more.</em>
          </h2>
          <p className="text-[rgba(240,237,232,0.5)] text-lg mb-10 max-w-xl mx-auto leading-relaxed">
            Join thousands of donors who've discovered that evidence-based giving doesn't mean sacrifice — it means impact.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              to="/explore"
              className="btn-pill btn-pill-dark group gap-2.5 px-8 py-4 text-base"
            >
              Explore Charities
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
            <Link
              to="/allocator"
              className="btn-pill btn-pill-outline gap-2 px-8 py-4 text-base"
            >
              Build My Portfolio
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function LandingPage() {
  return (
    <main className="bg-[#0c0c0c]">
      <HeroSection />
      <DollarRaceSection />
      <StatsSection />
      <HowItWorksSection />
      <HallSection />
      <CTASection />
    </main>
  );
}

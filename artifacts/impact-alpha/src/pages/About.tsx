import { useState, useRef, useEffect } from "react";
import { BookOpen, BarChart3, Clock, HelpCircle, ExternalLink, ChevronDown, ChevronUp, TrendingUp, DollarSign, Eye } from "lucide-react";
import { useIntersectionObserver } from "@/hooks/useIntersectionObserver";

function useCountUp(target: number, isVisible: boolean, duration = 1200, decimals = 0) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (!isVisible) return;
    let start = 0;
    const steps = duration / 16;
    const inc = target / steps;
    const t = setInterval(() => {
      start += inc;
      if (start >= target) { setVal(target); clearInterval(t); }
      else setVal(Number(start.toFixed(decimals)));
    }, 16);
    return () => clearInterval(t);
  }, [isVisible, target, duration, decimals]);
  return val;
}

const TIMELINE = [
  { year: "1972", emoji: "📖", title: "Singer's Famine Essay", desc: "Peter Singer publishes 'Famine, Affluence and Morality' — arguing that if we can prevent something bad without sacrificing anything of comparable moral importance, we ought to do it." },
  { year: "2006", emoji: "🔬", title: "GiveWell Founded", desc: "Holden Karnofsky and Elie Hassenfeld found GiveWell — the first organization dedicated to rigorously comparing charities by cost-effectiveness, not just overhead ratios." },
  { year: "2009", emoji: "🤝", title: "Giving What We Can", desc: "William MacAskill and Toby Ord launch Giving What We Can, a community of people pledging 10% of their income to the most effective charities. 9,000+ members today." },
  { year: "2011", emoji: "🎓", title: "80,000 Hours", desc: "Research organization publishing evidence-based career advice focused on having the most positive impact — now one of the leading sources of thinking about high-impact careers." },
  { year: "2013", emoji: "💡", title: "Open Philanthropy", desc: "Focused on cause prioritization and hits-based giving, Open Philanthropy has distributed over $1B to global health, biosecurity, and AI safety." },
  { year: "2023", emoji: "📊", title: "The 100× Research", desc: "Caviola et al. publish landmark research in Psychological Science showing people estimate a 1.5× gap between best and typical charities — when the real gap is 100× or more." },
  { year: "2025", emoji: "🚀", title: "ImpactAlpha", desc: "Built to make evidence-based giving accessible to everyone — from first-time donors to seasoned philanthropists. Real data, plain English, no jargon." },
];

const FAQS = [
  {
    q: "Is overhead always a bad sign?",
    a: "No — overhead is a signal, not a verdict. A charity spending 30% on overhead to run highly effective programs may do vastly more good than one spending 5% on ineffective work. The charity 'overhead myth' has been widely criticized by researchers. We show overhead as one data point alongside cost-per-outcome and evidence quality. For animal welfare and climate charities, overhead benchmarks differ from global health — always compare within categories.",
  },
  {
    q: "Why are some well-known charities rated 1-2 stars?",
    a: "Brand recognition and fundraising success don't correlate with impact per dollar. ASPCA, Wounded Warrior Project, and Susan G. Komen raise hundreds of millions annually based on emotional marketing — but independent analysis shows they spend 38-44% on overhead, and their cost-per-outcome is far higher than specialized alternatives. Our ratings reflect evidence quality, program spend, and cost-effectiveness — not popularity.",
  },
  {
    q: "How do you calculate 'what $100 buys'?",
    a: "We use the charity's published cost-per-outcome from GiveWell evaluations, randomized trials, or independent audits, then apply their program spend ratio. For example: Against Malaria Foundation spends 91% on programs and uses ~$5 per net. $100 × 91% / $5 = ~18 nets. Each net protects ~2 people for 2 years, giving '36+ people protected.' We show conservative estimates, not best-case projections.",
  },
  {
    q: "How often is this data updated?",
    a: "Our data is based on GiveWell evaluations (updated annually), IRS 990 filings, and peer-reviewed research. Charities with 'High' confidence ratings come from recent RCT evidence. 'Medium' reflects strong-but-evolving evidence. 'Estimated' means we rely on proxies or older studies — interpret those with more caution. We aim to review all data at least annually.",
  },
  {
    q: "Why aren't all charities listed?",
    a: "We focus on charities where impact can be meaningfully measured and compared across cause areas. Arts, civic institutions, advocacy for systemic change, and many local organizations create enormous value that is genuinely impossible to quantify — and we'd rather not compare them unfairly to highly measurable global health interventions. ImpactAlpha is a tool for evidence-based giving within measurable domains, not a judgment on all charitable work.",
  },
  {
    q: "Is this financial advice?",
    a: "No. ImpactAlpha scores and rankings are informational estimates to help you make more thoughtful giving decisions. They are not official endorsements, financial advice, or guarantees of outcomes. Always do your own research. We recommend GiveWell, Giving What We Can, and Animal Charity Evaluators as primary sources for your giving decisions.",
  },
];

const SOURCES = [
  { name: "GiveWell", url: "https://www.givewell.org", desc: "The gold standard for charity research. Annual cost-effectiveness analyses for top charities." },
  { name: "Giving What We Can", url: "https://www.givingwhatwecan.org", desc: "Cause prioritization, pledge community, and charity recommendations." },
  { name: "Animal Charity Evaluators", url: "https://animalcharityevaluators.org", desc: "Evidence-based charity recommendations for animal welfare." },
  { name: "Charity Navigator", url: "https://www.charitynavigator.org", desc: "Financial health, accountability, and IRS 990 data." },
  { name: "Our World in Data", url: "https://ourworldindata.org", desc: "Research and data visualizations on global poverty, health, and development." },
  { name: "Happier Lives Institute", url: "https://www.happierlives.org", desc: "Wellbeing-focused charity research — evaluates mental health and subjective wellbeing." },
  { name: "Caviola et al. 2023", url: "https://doi.org/10.1177/09567976221141399", desc: "\"Donors vastly underestimate differences in charities' effectiveness.\" Psychological Science." },
];

function FAQItem({ q, a, index }: { q: string; a: string; index: number }) {
  const [open, setOpen] = useState(false);
  return (
    <div
      className={`border rounded-2xl overflow-hidden transition-all duration-200 ${open ? "border-[#c9a84c]/20 shadow-sm" : "border-[#282828]"}`}
      data-testid={`faq-${index}`}
    >
      <button
        onClick={() => setOpen(!open)}
        className="w-full px-6 py-5 flex items-start justify-between gap-4 text-left hover:bg-[#181818] transition-colors"
      >
        <span className="font-semibold text-[#f0ede8] text-base leading-snug">{q}</span>
        <span className="shrink-0 mt-0.5">
          {open
            ? <ChevronUp className="w-5 h-5 text-[#c9a84c]" />
            : <ChevronDown className="w-5 h-5 text-[rgba(240,237,232,0.35)]" />}
        </span>
      </button>
      {open && (
        <div className="px-6 pb-5 text-[rgba(240,237,232,0.5)] text-sm leading-relaxed border-t border-[#282828] pt-4">
          {a}
        </div>
      )}
    </div>
  );
}

function PerceptionGapSection() {
  const { ref, isVisible } = useIntersectionObserver({ threshold: 0.2 });

  const bars = [
    { label: "Average donor's estimate", multiplier: 1.5, color: "bg-gray-400", textColor: "text-[rgba(240,237,232,0.5)]", width: "5%" },
    { label: "Optimistic researcher estimate", multiplier: 50, color: "bg-[#d97706]", textColor: "text-[#92400e]", width: "50%" },
    { label: "Reality (GiveWell top vs. average)", multiplier: 100, color: "bg-[#c9a84c]", textColor: "text-[#c9a84c]", width: "100%" },
  ];

  return (
    <section
      ref={ref as React.RefObject<HTMLElement>}
      className="py-16 rounded-3xl border border-[#282828] bg-[#181818] mb-8"
    >
      <div className="px-6 sm:px-10">
        <div className="flex items-center gap-3 mb-3">
          <Eye className="w-5 h-5 text-[#c9a84c]" />
          <h2 className="font-display text-2xl font-bold text-[#c9a84c]">The Perception Gap</h2>
        </div>
        <p className="text-[rgba(240,237,232,0.5)] mb-10 max-w-2xl">
          Donors dramatically underestimate how much charity quality varies. This isn't a small rounding error — it's a 66× gap between perception and reality.
        </p>

        <div className="space-y-6">
          {bars.map((bar, i) => (
            <div
              key={bar.label}
              className={`transition-all duration-700 ${isVisible ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-8"}`}
              style={{ transitionDelay: `${i * 200}ms` }}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-semibold text-[rgba(240,237,232,0.5)]">{bar.label}</span>
                <span className={`font-black text-xl ${bar.textColor}`}>{bar.multiplier}×</span>
              </div>
              <div className="h-10 bg-[#282828] rounded-xl overflow-hidden">
                <div
                  className={`h-full ${bar.color} rounded-xl flex items-center px-4 transition-all duration-1000 ease-out`}
                  style={{ width: isVisible ? bar.width : "0%" }}
                >
                  {bar.multiplier >= 50 && (
                    <span className="text-white text-xs font-bold whitespace-nowrap">{bar.multiplier}× better</span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8 p-5 bg-[#c9a84c]/5 rounded-2xl border border-[#0042E4]/10">
          <p className="text-[rgba(240,237,232,0.5)] text-sm leading-relaxed">
            <strong>The implication:</strong> If you give $1,000 to an average charity when a top charity was available, you've effectively thrown away $900-$990 of potential impact. The best charities aren't 10% better — they're orders of magnitude more effective, at the same cost to you.
          </p>
        </div>
      </div>
    </section>
  );
}

function SROIMethodologySection() {
  const { ref, isVisible } = useIntersectionObserver({ threshold: 0.2 });
  const factors = [
    { label: "Cost-per-outcome", weight: 60, color: "#1e40af", desc: "The primary driver. How many lives saved, people dewormed, or outcomes achieved per dollar, sourced from GiveWell evaluations and randomized controlled trials." },
    { label: "Program spend ratio", weight: 25, color: "#d97706", desc: "What percentage of donations reaches programs vs. overhead. Sourced from IRS 990 filings and annual reports. Not the only factor, but an important signal." },
    { label: "Evidence quality", weight: 15, color: "#0369a1", desc: "How rigorously the impact has been measured. 'High' = multiple independent RCTs. 'Medium' = strong observational evidence. 'Estimated' = proxy measures." },
  ];

  const w60 = useCountUp(60, isVisible, 1000);
  const w25 = useCountUp(25, isVisible, 800);
  const w15 = useCountUp(15, isVisible, 600);
  const weights = [w60, w25, w15];

  return (
    <section
      ref={ref as React.RefObject<HTMLElement>}
      className="py-16 rounded-3xl border border-[#282828] bg-[#181818] mb-8"
    >
      <div className="px-6 sm:px-10">
        <div className="flex items-center gap-3 mb-3">
          <BarChart3 className="w-5 h-5 text-[#c9a84c]" />
          <h2 className="font-display text-2xl font-bold text-[#c9a84c]">How We Rate Charities</h2>
        </div>
        <p className="text-[rgba(240,237,232,0.5)] mb-8 max-w-2xl">
          Our 5-star impact ratings combine three factors — each weighted by how strongly it predicts real-world impact.
        </p>

        <div className="space-y-6">
          {factors.map((f, i) => (
            <div
              key={f.label}
              className={`transition-all duration-700 ${isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"}`}
              style={{ transitionDelay: `${i * 150}ms` }}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-3">
                  <div className="w-4 h-4 rounded-sm" style={{ backgroundColor: f.color }} />
                  <span className="font-bold text-[#f0ede8]">{f.label}</span>
                </div>
                <span className="font-black text-2xl" style={{ color: f.color }}>{weights[i]}%</span>
              </div>
              <div className="h-3 bg-[#282828] rounded-full overflow-hidden mb-2">
                <div
                  className="h-full rounded-full transition-all duration-1000 ease-out"
                  style={{ width: isVisible ? `${f.weight}%` : "0%", backgroundColor: f.color }}
                />
              </div>
              <p className="text-sm text-[rgba(240,237,232,0.5)] leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>

        <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { stars: 5, label: "Exceptional", desc: "Multiple RCTs, GiveWell top charity, <15% overhead", cardClass: "bg-[#c9a84c]/5 border border-[#c9a84c]/20" },
            { stars: 3, label: "Good", desc: "Solid evidence, reasonable efficiency, measurable outcomes", cardClass: "bg-blue-600/5 border border-blue-600/20" },
            { stars: 1, label: "Poor", desc: "High overhead, limited evidence, low cost-effectiveness", cardClass: "bg-[rgba(224,82,82,0.07)] border border-[rgba(224,82,82,0.2)]" },
          ].map((s) => (
            <div key={s.stars} className={`rounded-2xl p-4 ${s.cardClass}`}>
              <div className="flex gap-0.5 mb-2">
                {Array.from({ length: 5 }).map((_, i) => (
                  <svg key={i} className={`w-3.5 h-3.5 ${i < s.stars ? "text-[#d97706]" : "text-[rgba(240,237,232,0.35)]"}`} fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                ))}
              </div>
              <p className="font-bold text-[#f0ede8] text-sm">{s.label}</p>
              <p className="text-xs text-[rgba(240,237,232,0.5)] mt-0.5 leading-relaxed">{s.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function TimelineSection() {
  const { ref, isVisible } = useIntersectionObserver({ threshold: 0.1 });
  return (
    <section
      ref={ref as React.RefObject<HTMLElement>}
      className="py-16 rounded-3xl border border-[#282828] bg-[#181818] mb-8"
    >
      <div className="px-6 sm:px-10">
        <div className="flex items-center gap-3 mb-3">
          <Clock className="w-5 h-5 text-[#c9a84c]" />
          <h2 className="font-display text-2xl font-bold text-[#c9a84c]">The Effective Giving Movement</h2>
        </div>
        <p className="text-[rgba(240,237,232,0.5)] mb-10">From a 1972 philosophy essay to a $5B+ global movement.</p>

        <div className="relative">
          <div className="absolute left-[52px] top-0 bottom-0 w-px bg-[#c9a84c]/12" />
          <div className="space-y-8">
            {TIMELINE.map((item, i) => (
              <div
                key={item.year}
                className={`flex gap-6 transition-all duration-700 ${isVisible ? "opacity-100 translate-x-0" : "opacity-0 translate-x-8"}`}
                style={{ transitionDelay: `${i * 100}ms` }}
              >
                <div className="shrink-0 flex flex-col items-center gap-2 w-[52px]">
                  <div className="w-10 h-10 rounded-2xl bg-[#c9a84c]/8 border border-[#0042E4]/15 flex items-center justify-center text-lg z-10">
                    {item.emoji}
                  </div>
                </div>
                <div className="flex-1 pb-2">
                  <div className="flex items-baseline gap-3 mb-1">
                    <span className="text-xs font-black text-[#d97706] tracking-wider">{item.year}</span>
                    <h3 className="font-bold text-[#f0ede8]">{item.title}</h3>
                  </div>
                  <p className="text-[rgba(240,237,232,0.5)] text-sm leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export default function About() {
  return (
    <div className="min-h-screen bg-[#181818]" data-testid="about-page">
      {/* Header */}
      <div className="relative bg-[#181818] py-14">
        <div className="max-w-3xl mx-auto px-4 sm:px-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-2xl bg-[#d97706]/12 flex items-center justify-center">
              <BookOpen className="w-5 h-5 text-[#d97706]" />
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-white">The Research</h1>
          </div>
          <p className="text-white/60">The science behind evidence-based giving and how we calculate impact ratings.</p>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-4">

        {/* The 100× claim */}
        <section className="py-10 rounded-3xl border border-[#282828] bg-[#181818]">
          <div className="px-6 sm:px-10">
            <div className="flex items-center gap-3 mb-4">
              <TrendingUp className="w-5 h-5 text-[#c9a84c]" />
              <h2 className="font-display text-2xl font-bold text-[#c9a84c]">The 100× Claim</h2>
            </div>

            <blockquote className="border-l-4 border-[#0042E4] pl-6 py-2 mb-6">
              <p className="text-[rgba(240,237,232,0.5)] text-lg font-medium italic leading-relaxed">
                "Most donors think the best charities are about 1.5× better than average. Research suggests the actual ratio is closer to 100× — or more."
              </p>
              <footer className="text-sm text-[rgba(240,237,232,0.35)] mt-2 not-italic">— Caviola et al. (2023), Psychological Science</footer>
            </blockquote>

            <p className="text-[rgba(240,237,232,0.5)] leading-relaxed mb-4">
              The foundational research comes from <strong>Caviola et al. (2023)</strong>, published in <em>Psychological Science</em>. The paper found that while the average person estimates a ~1.5× difference between the best and typical charities, cost-effectiveness analyses by GiveWell suggest differences of <strong>100× or more in lives saved per dollar</strong>.
            </p>
            <p className="text-[rgba(240,237,232,0.5)] leading-relaxed mb-4">
              This isn't cherry-picking. Consider: The Against Malaria Foundation saves a life for ~$5,500. The average large US charity, at ~50% program spend on less-targeted interventions, might save a life for $500,000–$1M equivalent. That's a <strong>100–180× difference</strong> — and both organizations receive similar donor dollars.
            </p>
            <p className="text-[rgba(240,237,232,0.5)] leading-relaxed">
              The <strong>Happier Lives Institute World Happiness Report (2025)</strong> extends this to wellbeing: interventions like StrongMinds' group therapy deliver wellbeing gains at costs competitive with the very best global health charities — and vastly more than typical donations.
            </p>
          </div>
        </section>

        {/* Perception gap visual */}
        <PerceptionGapSection />

        {/* Shocking comparisons */}
        <section className="py-10 rounded-3xl border border-[#282828] bg-[#181818]">
          <div className="px-6 sm:px-10">
            <div className="flex items-center gap-3 mb-4">
              <DollarSign className="w-5 h-5 text-[#c9a84c]" />
              <h2 className="font-display text-2xl font-bold text-[#c9a84c]">Real Numbers That Shock People</h2>
            </div>
            <p className="text-[rgba(240,237,232,0.5)] mb-8">The same dollars can do radically different amounts of good, depending on where they go.</p>

            <div className="space-y-4">
              {[
                {
                  comparison: "Training 1 guide dog ($50,000) vs. curing 2,000 people of blindness ($50,000)",
                  context: "Fred Hollows Foundation restores sight for $25/person via cataract surgery. Training one guide dog costs $50,000. The same money could restore sight to 2,000 blind people permanently — giving them back their careers, their independence, and their ability to care for their families.",
                  emoji: "👁️"
                },
                {
                  comparison: "One year of ASPCA overhead ($142M) vs. deworming 100 million children ($142M)",
                  context: "In 2022, ASPCA spent over $140M on overhead, fundraising, and administration — a 44% overhead rate. Deworm the World treats children for $1.40 each. The same dollars could protect 100 million children from intestinal parasites that stunt their growth and keep them out of school.",
                  emoji: "💊"
                },
                {
                  comparison: "Susan G. Komen's cost per life saved (~$890,000) vs. Against Malaria Foundation (~$5,500)",
                  context: "Komen raises hundreds of millions per year for breast cancer — but with 43% overhead and diffuse research funding, independent analysts estimate a cost of $890,000 per life saved. AMF saves a life for $5,500. Both are listed as 'charities.' The difference is 160×.",
                  emoji: "🛡️"
                },
              ].map((item, i) => (
                <div key={i} className="rounded-2xl border border-[#282828] overflow-hidden">
                  <div className="bg-[#181818] px-5 py-4 flex items-start gap-3">
                    <span className="text-2xl">{item.emoji}</span>
                    <p className="font-bold text-[#f0ede8] text-sm leading-snug">{item.comparison}</p>
                  </div>
                  <div className="px-5 py-4">
                    <p className="text-[rgba(240,237,232,0.5)] text-sm leading-relaxed">{item.context}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Methodology */}
        <SROIMethodologySection />

        {/* Timeline */}
        <TimelineSection />

        {/* FAQ */}
        <section className="py-10 rounded-3xl border border-[#282828] bg-[#181818]">
          <div className="px-6 sm:px-10">
            <div className="flex items-center gap-3 mb-6">
              <HelpCircle className="w-5 h-5 text-[#c9a84c]" />
              <h2 className="font-display text-2xl font-bold text-[#c9a84c]">Frequently Asked Questions</h2>
            </div>
            <div className="space-y-3">
              {FAQS.map((faq, i) => (
                <FAQItem key={i} q={faq.q} a={faq.a} index={i} />
              ))}
            </div>
          </div>
        </section>

        {/* Sources */}
        <section className="py-10 rounded-3xl border border-[#282828] bg-[#181818]">
          <div className="px-6 sm:px-10">
            <div className="flex items-center gap-3 mb-6">
              <BookOpen className="w-5 h-5 text-[#c9a84c]" />
              <h2 className="font-display text-2xl font-bold text-[#c9a84c]">Our Sources</h2>
            </div>
            <p className="text-[rgba(240,237,232,0.5)] mb-6 text-sm">All data is sourced from publicly available research. We do not take sponsorship from any charity.</p>
            <div className="space-y-3">
              {SOURCES.map((s) => (
                <a
                  key={s.name}
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start justify-between gap-4 p-4 rounded-xl border border-[#282828] hover:border-[#c9a84c]/20 hover:bg-[#c9a84c]/3 transition-all group"
                >
                  <div>
                    <p className="font-bold text-[#c9a84c] group-hover:underline text-sm">{s.name}</p>
                    <p className="text-[rgba(240,237,232,0.5)] text-xs mt-0.5 leading-relaxed">{s.desc}</p>
                  </div>
                  <ExternalLink className="w-4 h-4 text-[rgba(240,237,232,0.35)] group-hover:text-[#c9a84c] shrink-0 mt-0.5 transition-colors" />
                </a>
              ))}
            </div>
          </div>
        </section>

      </div>
    </div>
  );
}

import { useState, useEffect, useRef, useMemo } from "react";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import { Calculator, Shuffle, ChevronRight, RefreshCw, Share2, Check, TrendingUp, AlertTriangle, Download } from "lucide-react";
import charities from "@/data/charities.json";
import html2canvas from "html2canvas";
import { toast } from "sonner";
import ShareableImpactCard from "@/components/ShareableImpactCard";

type Charity = typeof charities[0];

const CAUSE_AREAS = ["Global Health", "Food Security", "Education", "Climate", "Animal Welfare", "Cash Transfers", "Mental Health"];
const CHART_COLORS = ["#c9a84c","#d97706","#3366ff","#f59e0b","#0891b2","#ea580c","#60a5fa","#fb923c"];

function formatAmount(n: number): string {
  if (n >= 1000) return `$${(n / 1000).toFixed(1)}K`;
  return `$${n.toLocaleString()}`;
}

function getImpactStatement(charity: Charity, amount: number): string {
  const programDollars = Math.round(amount * charity.program_spend_pct / 100);
  const units = Math.max(1, Math.round(programDollars / charity.cost_per_outcome));

  const statements: Record<string, string> = {
    "against-malaria-foundation": `${Math.max(1, Math.round(programDollars / 5))} malaria nets distributed`,
    "malaria-consortium": `${units} children protected from malaria`,
    "helen-keller-international": `${Math.max(1, Math.round(programDollars / 1))} Vitamin A doses given`,
    "new-incentives": `${Math.max(1, Math.round(programDollars / 15))} children vaccinated`,
    "givedirectly": `$${Math.round(programDollars)} transferred in cash`,
    "deworm-the-world": `${Math.max(1, Math.round(programDollars / 1.4))} children dewormed`,
    "fred-hollows-foundation": `${Math.max(1, Math.round(programDollars / 25))} people's sight restored`,
    "strongminds": `${Math.max(1, Math.round(programDollars / 62))} months of depression-free life`,
    "pratham": `${Math.max(1, Math.round(programDollars / 40))} children gaining literacy`,
    "the-humane-league": `${Math.max(100, Math.round(programDollars / 0.01))} animals with improved welfare`,
    "clean-air-task-force": `~${Math.max(1, Math.round(programDollars))} tonnes of CO₂ avoided (via policy)`,
    "action-against-hunger": `${Math.max(1, Math.round(programDollars / 200))} children treated for malnutrition`,
    "sightsavers": `${Math.max(1, Math.round(programDollars / 30))} people's sight protected`,
    "sci-foundation": `${Math.max(1, Math.round(programDollars / 2))} children treated for parasites`,
    "dispensers-for-safe-water": `${Math.max(1, Math.round(programDollars / 4))} years of safe water`,
    "village-enterprise": `${Math.max(1, Math.round(programDollars / 750))} families helped start businesses`,
    "brac": `${Math.max(1, Math.round(programDollars / 600))} families on path out of poverty`,
    "friendship-bench": `${Math.max(1, Math.round(programDollars / 180))} people treated for depression`,
  };

  return statements[charity.id] || `~${Math.max(1, units)} people directly helped`;
}

const TYPICAL_CHARITY_EXAMPLES = [
  { name: "American Red Cross", programSpend: 68, costPerLife: 120000, what: "Disaster relief and blood services", overhead: "32% overhead" },
  { name: "ASPCA", programSpend: 56, costPerLife: 4200, what: "Animal welfare programs (US only)", overhead: "44% overhead" },
  { name: "Susan G. Komen", programSpend: 57, costPerLife: 890000, what: "Breast cancer research and awareness", overhead: "43% overhead" },
];

interface ImpactComparisonProps {
  amount: number;
  allocation: { charity: Charity; amount: number }[];
  isVisible: boolean;
}

const AVG_CHARITY_COST_PER_PERSON = 147000;

function ImpactComparisonPanel({ amount, allocation, isVisible }: ImpactComparisonProps) {
  const avgProgramSpend = 0.46;
  const impactAlphaProgramSpend = allocation.length
    ? allocation.reduce((s, a) => s + a.charity.program_spend_pct / 100 * a.amount, 0) / amount
    : 0.88;
  const multiplier = impactAlphaProgramSpend / avgProgramSpend;

  const avgDollars = Math.round(amount * avgProgramSpend);
  const impactDollars = Math.round(amount * impactAlphaProgramSpend);

  const avgPeople = Math.max(0, parseFloat((amount / AVG_CHARITY_COST_PER_PERSON).toFixed(3)));
  const topCharity = allocation.length
    ? allocation.reduce((best, a) => a.charity.cost_per_outcome < best.charity.cost_per_outcome ? a : best, allocation[0])
    : null;
  const impactPeopleExact = topCharity ? topCharity.amount / topCharity.charity.cost_per_outcome : 0;
  const impactPeopleDisplay = impactPeopleExact >= 1 ? Math.floor(impactPeopleExact) : impactPeopleExact.toFixed(2);
  const impactUnit = topCharity ? topCharity.charity.outcome_unit : "people helped";

  const [avgCount, setAvgCount] = useState(0);
  const [impactCount, setImpactCount] = useState(0);
  const [peopleCount, setPeopleCount] = useState(0);

  useEffect(() => {
    if (!isVisible) return;
    let start = 0;
    const steps = 1200 / 16;
    const incA = avgDollars / steps;
    const incB = impactDollars / steps;
    const incP = (typeof impactPeopleDisplay === "number" ? impactPeopleDisplay : parseFloat(String(impactPeopleDisplay))) / steps;
    const timer = setInterval(() => {
      start += 1;
      setAvgCount(Math.min(Math.round(start * incA), avgDollars));
      setImpactCount(Math.min(Math.round(start * incB), impactDollars));
      setPeopleCount(Math.min(Math.round(start * incP * 100) / 100, typeof impactPeopleDisplay === "number" ? impactPeopleDisplay : parseFloat(String(impactPeopleDisplay))));
      if (start >= steps) clearInterval(timer);
    }, 16);
    return () => clearInterval(timer);
  }, [isVisible, avgDollars, impactDollars, impactPeopleDisplay]);

  return (
    <div
      className="rounded-3xl border border-[#282828] overflow-hidden bg-[#181818]"
      data-testid="impact-comparison-panel"
    >
      <div className="bg-gradient-to-r from-[#c9a84c]/5 to-[#c9a84c]/8 px-6 py-4 border-b border-[#282828] flex items-center gap-2">
        <TrendingUp className="w-4 h-4 text-[#c9a84c]" />
        <h3 className="font-bold text-[#f0ede8]">ImpactAlpha vs. Average Charity</h3>
        <span className="ml-auto text-xs text-[rgba(240,237,232,0.35)] italic">Same dollars, very different impact</span>
      </div>
      <div className="p-6">
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-red-50 rounded-2xl border border-red-100 p-5">
            <p className="text-[10px] font-black uppercase tracking-widest text-red-400 mb-3">Average US Charity</p>
            <div className="text-3xl font-black text-red-600 mb-1">
              ${isVisible ? avgCount.toLocaleString() : "0"}
            </div>
            <p className="text-red-500 text-xs font-semibold mb-3">reaches programs</p>
            <div className="h-2 bg-red-100 rounded-full overflow-hidden mb-3">
              <div
                className="h-full bg-red-400 rounded-full transition-all duration-1000 ease-out"
                style={{ width: isVisible ? `${Math.round(avgProgramSpend * 100)}%` : "0%" }}
              />
            </div>
            <p className="text-[10px] text-red-400 font-semibold">{Math.round(avgProgramSpend * 100)}% program spend (sector avg)</p>
          </div>

          <div className="bg-[#c9a84c]/5 rounded-2xl border border-[#c9a84c]/15 p-5">
            <p className="text-[10px] font-black uppercase tracking-widest text-[#c9a84c] mb-3">ImpactAlpha Portfolio</p>
            <div className="text-3xl font-black text-[#c9a84c] mb-1">
              ${isVisible ? impactCount.toLocaleString() : "0"}
            </div>
            <p className="text-[#c9a84c] text-xs font-semibold mb-3">reaches programs</p>
            <div className="h-2 bg-[#c9a84c]/12 rounded-full overflow-hidden mb-3">
              <div
                className="h-full bg-[#c9a84c] rounded-full transition-all duration-1000 ease-out"
                style={{ width: isVisible ? `${Math.round(impactAlphaProgramSpend * 100)}%` : "0%" }}
              />
            </div>
            <p className="text-[10px] text-[#c9a84c] font-semibold">{Math.round(impactAlphaProgramSpend * 100)}% program spend (this portfolio)</p>
          </div>
        </div>

        {/* People outcomes count-up */}
        {topCharity && (
          <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="bg-red-50 rounded-xl border border-red-100 p-3 text-center">
              <p className="text-[9px] font-black uppercase tracking-widest text-red-400 mb-1">Average charity</p>
              <div className="text-2xl font-black text-red-500">
                {isVisible ? avgPeople.toFixed(3) : "0.000"}
              </div>
              <p className="text-red-400 text-[10px] font-semibold mt-0.5">outcomes at $147K each</p>
            </div>
            <div className="bg-[#c9a84c]/5 rounded-xl border border-[#c9a84c]/15 p-3 text-center">
              <p className="text-[9px] font-black uppercase tracking-widest text-[#c9a84c] mb-1">
                {topCharity.charity.name.split(" ").slice(0, 2).join(" ")}
              </p>
              <div className="text-2xl font-black text-[#c9a84c]">
                {isVisible ? (peopleCount >= 1 ? Math.floor(peopleCount) : peopleCount.toFixed(2)) : "0"}
              </div>
              <p className="text-[#c9a84c] text-[10px] font-semibold mt-0.5">{impactUnit}</p>
            </div>
          </div>
        )}

        <div className="mt-4 text-center py-3 bg-[#d97706]/8 rounded-xl border border-[#f5c400]/20">
          <span className="text-[#c9a84c] font-black text-lg">
            {multiplier.toFixed(1)}× more
          </span>
          <span className="text-[rgba(240,237,232,0.5)] text-sm ml-2">of your money reaches programs vs. the average charity</span>
        </div>
      </div>
    </div>
  );
}

interface RandomCharityCompareProps {
  amount: number;
  topCharity: Charity;
  isVisible: boolean;
}

function RandomCharityComparePanel({ amount, topCharity, isVisible }: RandomCharityCompareProps) {
  const typical = TYPICAL_CHARITY_EXAMPLES[Math.floor(Date.now() / 86400000) % TYPICAL_CHARITY_EXAMPLES.length];
  const typicalProgram = Math.round(amount * typical.programSpend / 100);
  const topProgram = Math.round(amount * topCharity.program_spend_pct / 100);

  return (
    <div
      className="rounded-3xl border border-[#282828] overflow-hidden bg-[#181818]"
      data-testid="random-charity-compare"
    >
      <div className="bg-gradient-to-r from-[rgba(224,82,82,0.06)] to-[#1a4731]/5 px-6 py-4 border-b border-[#282828] flex items-center gap-2">
        <AlertTriangle className="w-4 h-4 text-red-500" />
        <h3 className="font-bold text-[#f0ede8]">Compare to a Typical Charity</h3>
      </div>
      <div className="p-6">
        <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] gap-0">
          {/* Typical charity */}
          <div className={`p-4 rounded-2xl border border-red-100 bg-red-50 transition-all duration-700 ${isVisible ? "opacity-100" : "opacity-0 translate-y-4"}`}>
            <div className="flex items-start gap-3 mb-3">
              <div className="w-9 h-9 rounded-xl bg-red-100 flex items-center justify-center text-sm font-black text-red-500 shrink-0">
                {typical.name.charAt(0)}
              </div>
              <div>
                <p className="font-bold text-[#f0ede8] text-sm leading-tight">{typical.name}</p>
                <span className="inline-block mt-0.5 px-1.5 py-0.5 bg-red-100 text-red-600 text-[9px] font-black uppercase tracking-wider rounded-full">{typical.overhead}</span>
              </div>
            </div>
            <p className="text-[rgba(240,237,232,0.5)] text-xs mb-3">{typical.what}</p>
            <div>
              <p className="text-[9px] font-bold uppercase tracking-wider text-[rgba(240,237,232,0.35)] mb-0.5">Your {formatAmount(amount)} buys</p>
              <p className="font-black text-red-600 text-base">${typicalProgram.toLocaleString()}</p>
              <p className="text-red-400 text-xs">reaching programs</p>
            </div>
          </div>

          {/* VS */}
          <div className="flex items-center justify-center px-4 py-3">
            <span className="w-9 h-9 rounded-full bg-[#282828] flex items-center justify-center text-[10px] font-black text-[rgba(240,237,232,0.35)]">VS</span>
          </div>

          {/* Top charity */}
          <div className={`p-4 rounded-2xl border border-[#c9a84c]/15 bg-[#c9a84c]/5 transition-all duration-700 delay-200 ${isVisible ? "opacity-100" : "opacity-0 translate-y-4"}`}>
            <div className="flex items-start gap-3 mb-3">
              <div className="w-9 h-9 rounded-xl bg-[#c9a84c]/12 flex items-center justify-center text-sm font-black text-[#c9a84c] shrink-0">
                {topCharity.name.charAt(0)}
              </div>
              <div>
                <p className="font-bold text-[#f0ede8] text-sm leading-tight">{topCharity.name}</p>
                <span className="inline-block mt-0.5 px-1.5 py-0.5 bg-[#c9a84c] text-white text-[9px] font-black uppercase tracking-wider rounded-full">Top Pick</span>
              </div>
            </div>
            <p className="text-[rgba(240,237,232,0.5)] text-xs mb-3">{topCharity.impact_description}</p>
            <div>
              <p className="text-[9px] font-bold uppercase tracking-wider text-[rgba(240,237,232,0.35)] mb-0.5">Your {formatAmount(amount)} buys</p>
              <p className="font-black text-[#c9a84c] text-base">${topProgram.toLocaleString()}</p>
              <p className="text-[#c9a84c] text-xs">reaching programs</p>
            </div>
          </div>
        </div>

        {/* What $100 buys comparison */}
        <div className={`mt-4 grid grid-cols-2 gap-3 transition-all duration-700 delay-400 ${isVisible ? "opacity-100" : "opacity-0"}`}>
          <div className="bg-red-50 rounded-xl p-3 border border-red-100">
            <p className="text-[9px] font-black uppercase tracking-widest text-red-400 mb-1">{typical.name}</p>
            <p className="text-xs text-[rgba(240,237,232,0.5)] italic">Impact unclear — outcome data not publicly tracked</p>
          </div>
          <div className="bg-[#d97706]/8 rounded-xl p-3 border border-[#f5c400]/20">
            <p className="text-[9px] font-black uppercase tracking-widest text-[#92400e] mb-1">{topCharity.name.split(" ").slice(0, 2).join(" ")}</p>
            <p className="text-xs text-[rgba(240,237,232,0.5)] font-semibold">{topCharity.what_100_buys}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function useCountUpEffect(target: number, isVisible: boolean) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!isVisible) return;
    let start = 0;
    const increment = target / 80;
    const timer = setInterval(() => {
      start += increment;
      if (start >= target) { setCount(Math.round(target)); clearInterval(timer); }
      else setCount(Math.floor(start));
    }, 16);
    return () => clearInterval(timer);
  }, [isVisible, target]);
  return count;
}

interface TooltipPayload { name: string; value: number }
interface TooltipProps { active?: boolean; payload?: TooltipPayload[] }
const CustomTooltip = ({ active, payload }: TooltipProps) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl shadow-2xl border border-[#282828] bg-[#181818] p-3 text-sm">
      <p className="font-bold text-[#f0ede8]">{payload[0].name}</p>
      <p className="text-[#c9a84c] font-semibold">{formatAmount(payload[0].value)}</p>
    </div>
  );
};

export default function DonationAllocator() {
  const [amount, setAmount] = useState(100);
  const [inputValue, setInputValue] = useState("100");
  const [selectedCauses, setSelectedCauses] = useState<string[]>([]);
  const [surpriseMe, setSurpriseMe] = useState(false);
  const [step, setStep] = useState<1 | 2>(1);
  const [allocation, setAllocation] = useState<{ charity: Charity; amount: number }[]>([]);
  const resultsRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const [resultsVisible, setResultsVisible] = useState(false);
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    if (step === 2 && resultsRef.current) {
      const observer = new IntersectionObserver(([e]) => {
        if (e.isIntersecting) setResultsVisible(true);
      }, { threshold: 0.1 });
      observer.observe(resultsRef.current);
      return () => observer.disconnect();
    }
    return undefined;
  }, [step]);

  const calculateAllocation = () => {
    let pool = [...charities] as Charity[];
    if (!surpriseMe && selectedCauses.length > 0) {
      pool = pool.filter((c) => selectedCauses.includes(c.cause_area));
    }
    pool = pool.filter((c) => c.impact_rating >= 4);
    pool.sort((a, b) => b.impact_rating - a.impact_rating || a.cost_per_outcome - b.cost_per_outcome);
    const top = pool.slice(0, 4);
    if (top.length === 0) {
      const fallback = [...charities].sort((a, b) => b.impact_rating - a.impact_rating).slice(0, 4);
      top.push(...fallback);
    }
    const totalRating = top.reduce((s, c) => s + c.impact_rating, 0);
    const alloc = top.map((c) => ({
      charity: c,
      amount: Math.round((c.impact_rating / totalRating) * amount),
    }));
    setAllocation(alloc);
    setStep(2);
    setTimeout(() => setResultsVisible(true), 200);
    setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 100);
  };

  const toggleCause = (cause: string) => {
    setSelectedCauses((prev) => prev.includes(cause) ? prev.filter((c) => c !== cause) : [...prev, cause]);
  };

  const handleSlider = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = Number(e.target.value);
    setAmount(v);
    setInputValue(String(v));
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.replace(/[^0-9]/g, "");
    setInputValue(raw);
    const n = Number(raw);
    if (!isNaN(n) && n >= 10 && n <= 10000) setAmount(n);
  };

  const handleShare = () => {
    const text = `My ImpactAlpha giving portfolio for ${formatAmount(amount)}: ${allocation.map((a) => `${a.charity.name} (${formatAmount(a.amount)})`).join(", ")}. Every dollar counts — maximize yours at impactalpha.com`;
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const handleDownload = async () => {
    if (!cardRef.current || downloading) return;
    setDownloading(true);
    await new Promise(resolve => setTimeout(resolve, 50));
    try {
      const canvas = await html2canvas(cardRef.current, {
        scale: 2,
        useCORS: true,
        allowTaint: true,
        backgroundColor: "#0e2a1d",
        logging: false,
        removeContainer: true,
      });
      const blob = await new Promise<Blob>((res, rej) =>
        canvas.toBlob(b => b ? res(b) : rej(new Error("toBlob failed")), "image/png")
      );
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `impactalpha-portfolio-${formatAmount(amount).replace(/[^0-9KM]/g, "")}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (err) {
      console.error("Download failed:", err);
      toast.error("Download failed — try opening in a new tab", {
        action: {
          label: "Open image",
          onClick: () => {
            if (cardRef.current) {
              html2canvas(cardRef.current, { scale: 2, allowTaint: true, backgroundColor: "#0e2a1d", logging: false })
                .then(c => window.open(c.toDataURL("image/png"), "_blank"))
                .catch(() => {});
            }
          },
        },
      });
    } finally {
      setDownloading(false);
    }
  };

  const pieData = allocation.map((a) => ({ name: a.charity.name, value: a.amount }));

  return (
    <div className="min-h-screen bg-[#181818]" data-testid="donation-allocator">
      {/* Header */}
      <div className="relative bg-[#181818] py-14">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-2xl bg-[#d97706]/12 flex items-center justify-center">
              <Calculator className="w-5 h-5 text-[#92400e]" />
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-white">Donation Allocator</h1>
          </div>
          <p className="text-white/60">Build your optimized giving portfolio in two steps.</p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
        {/* Stepper */}
        <div className="flex items-center gap-3 mb-10">
          {[{ n: 1, label: "Set Amount & Causes" }, { n: 2, label: "Your Impact Results" }].map(({ n, label }) => (
            <div key={n} className="flex items-center gap-2">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-black transition-all ${
                step >= n ? "bg-[#c9a84c] text-white" : "bg-[#282828] text-[rgba(240,237,232,0.35)]"
              }`}>
                {step > n ? <Check className="w-4 h-4" /> : n}
              </div>
              <span className={`text-sm font-semibold ${step >= n ? "text-[#c9a84c]" : "text-[rgba(240,237,232,0.35)]"}`}>{label}</span>
              {n < 2 && <ChevronRight className="w-4 h-4 text-[rgba(240,237,232,0.35)]" />}
            </div>
          ))}
        </div>

        {/* Step 1 */}
        {step === 1 && (
          <div className="rounded-3xl border border-[#282828] bg-[#181818] p-8 space-y-8">
            {/* Amount */}
            <div>
              <h2 className="font-display text-xl font-bold text-[#f0ede8] mb-6">How much do you want to give?</h2>
              <div className="flex items-center gap-3 mb-5">
                <span className="text-2xl font-black text-[rgba(240,237,232,0.35)]">$</span>
                <input
                  type="text"
                  inputMode="numeric"
                  value={inputValue}
                  onChange={handleInputChange}
                  className="flex-1 text-4xl font-black text-[#c9a84c] focus:outline-none border-b-2 border-[#c9a84c]/20 focus:border-[#c9a84c] pb-1 bg-transparent transition-colors"
                  data-testid="amount-input"
                />
              </div>
              <input
                type="range"
                min={10}
                max={10000}
                step={10}
                value={amount}
                onChange={handleSlider}
                className="w-full accent-[#c9a84c] h-2 rounded-full cursor-pointer"
                data-testid="amount-slider"
              />
              <div className="flex justify-between text-xs text-[rgba(240,237,232,0.35)] mt-1.5 font-medium">
                <span>$10</span><span>$2,500</span><span>$5,000</span><span>$10,000</span>
              </div>
            </div>

            {/* Cause selection */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-[#f0ede8]">Select cause areas <span className="text-[rgba(240,237,232,0.35)] font-normal text-sm">(optional)</span></h3>
                <label className="flex items-center gap-2 cursor-pointer">
                  <span className="text-sm text-[rgba(240,237,232,0.5)]">Surprise me</span>
                  <button
                    onClick={() => setSurpriseMe(!surpriseMe)}
                    data-testid="surprise-toggle"
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${surpriseMe ? "bg-[#c9a84c]" : "bg-[#282828]"}`}
                  >
                    <span className={`inline-block h-4 w-4 transform rounded-full bg-[#181818] transition-transform shadow-sm ${surpriseMe ? "translate-x-6" : "translate-x-1"}`} />
                  </button>
                  <Shuffle className="w-4 h-4 text-[rgba(240,237,232,0.35)]" />
                </label>
              </div>

              <div className="flex flex-wrap gap-2">
                {CAUSE_AREAS.map((cause) => (
                  <button
                    key={cause}
                    onClick={() => !surpriseMe && toggleCause(cause)}
                    data-testid={`cause-${cause.toLowerCase().replace(/\s+/g, "-")}`}
                    disabled={surpriseMe}
                    className={`px-4 py-2 rounded-xl text-sm font-semibold border transition-all ${
                      surpriseMe
                        ? "opacity-30 cursor-not-allowed bg-[#f0ebe2] border-[#282828] text-[rgba(240,237,232,0.35)]"
                        : selectedCauses.includes(cause)
                        ? "bg-[#c9a84c] text-white border-[#c9a84c] shadow-sm"
                        : "bg-[#181818] text-[rgba(240,237,232,0.5)] border-[#282828] hover:border-[#c9a84c]/40 hover:text-[#c9a84c]"
                    }`}
                  >
                    {cause}
                  </button>
                ))}
              </div>
              <p className="text-xs text-[rgba(240,237,232,0.35)] mt-3 italic">No selection = best picks across all cause areas</p>
            </div>

            <button
              onClick={calculateAllocation}
              data-testid="calculate-btn"
              className="w-full py-4 bg-[#c9a84c] text-white font-bold text-base rounded-2xl hover:bg-[#1da862] transition-all shadow-md hover:shadow-lg hover:scale-[1.01] active:scale-[0.99] flex items-center justify-center gap-2.5"
            >
              <Calculator className="w-5 h-5" />
              Calculate My Impact
            </button>
          </div>
        )}

        {/* Step 2 */}
        {step === 2 && (
          <div ref={resultsRef} className="space-y-6">
            {/* Back button */}
            <button
              onClick={() => { setStep(1); setResultsVisible(false); }}
              className="flex items-center gap-1.5 text-sm text-[rgba(240,237,232,0.5)] hover:text-[#c9a84c] font-medium transition-colors"
            >
              <RefreshCw className="w-4 h-4" /> Start over
            </button>

            {/* Summary card */}
            <div className={`bg-[#c9a84c] rounded-3xl p-8 text-white transition-all duration-700 ${resultsVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"}`}>
              <p className="text-white/60 text-sm font-semibold uppercase tracking-wider mb-2">Your optimized portfolio</p>
              <p className="font-display text-4xl font-black text-[#92400e]">{formatAmount(amount)}</p>
              <p className="text-white/70 mt-2">split across {allocation.length} high-impact charities</p>
            </div>

            {/* Donut chart + breakdown */}
            <div className={`rounded-3xl border border-[#282828] bg-[#181818] p-6 sm:p-8 transition-all duration-700 delay-200 ${resultsVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"}`}>
              <div className="grid grid-cols-1 md:grid-cols-[280px_1fr] gap-8 items-center">
                <div>
                  <ResponsiveContainer width="100%" height={240}>
                    <PieChart>
                      <Pie
                        data={pieData}
                        cx="50%"
                        cy="50%"
                        innerRadius={65}
                        outerRadius={100}
                        paddingAngle={3}
                        dataKey="value"
                        animationDuration={800}
                      >
                        {pieData.map((_, i) => (
                          <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip content={<CustomTooltip />} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                <div className="space-y-4">
                  {allocation.map((alloc, i) => {
                    const pct = Math.round((alloc.amount / amount) * 100);
                    return (
                      <div
                        key={alloc.charity.id}
                        className="flex items-start gap-3"
                        style={{ transitionDelay: `${i * 100}ms` }}
                        data-testid={`allocation-item-${i}`}
                      >
                        <div
                          className="w-3 h-3 rounded-full mt-1.5 shrink-0"
                          style={{ backgroundColor: CHART_COLORS[i % CHART_COLORS.length] }}
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2 mb-0.5">
                            <p className="font-bold text-[#f0ede8] text-sm truncate">{alloc.charity.name}</p>
                            <span className="shrink-0 font-black text-[#c9a84c] text-sm">{formatAmount(alloc.amount)}</span>
                          </div>
                          <p className="text-xs text-[#c9a84c] font-semibold">{getImpactStatement(alloc.charity, alloc.amount)}</p>
                          <div className="mt-1.5 w-full h-1.5 bg-[#282828] rounded-full overflow-hidden">
                            <div
                              className="h-full rounded-full transition-all duration-700 ease-out"
                              style={{
                                width: resultsVisible ? `${pct}%` : "0%",
                                backgroundColor: CHART_COLORS[i % CHART_COLORS.length],
                              }}
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Average vs ImpactAlpha comparison */}
            <div className={`transition-all duration-700 delay-300 ${resultsVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"}`}>
              <ImpactComparisonPanel
                amount={amount}
                allocation={allocation}
                isVisible={resultsVisible}
              />
            </div>

            {/* Compare to a typical charity */}
            {allocation.length > 0 && (
              <div className={`transition-all duration-700 delay-500 ${resultsVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"}`}>
                <RandomCharityComparePanel
                  amount={amount}
                  topCharity={allocation[0].charity}
                  isVisible={resultsVisible}
                />
              </div>
            )}

            {/* What $100 buys cards */}
            <div className={`grid grid-cols-1 sm:grid-cols-2 gap-4 transition-all duration-700 delay-400 ${resultsVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"}`}>
              {allocation.map((alloc, i) => (
                <div
                  key={alloc.charity.id}
                  className="bg-[#181818] rounded-2xl border border-[#282828] shadow-sm p-5"
                  data-testid={`impact-card-${i}`}
                >
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div>
                      <p className="font-bold text-[#f0ede8] text-sm">{alloc.charity.name}</p>
                      <span className="inline-block mt-1 px-2 py-0.5 bg-[#c9a84c]/8 text-[#c9a84c] text-[10px] font-semibold rounded-full">
                        {alloc.charity.cause_area}
                      </span>
                    </div>
                    <span className="shrink-0 font-black text-lg text-[#c9a84c]">{formatAmount(alloc.amount)}</span>
                  </div>
                  <div className="bg-[#d97706]/8 rounded-xl p-3 border border-[#f5c400]/20">
                    <p className="text-[9px] font-black uppercase tracking-widest text-[#92400e] mb-1">Your money buys</p>
                    <p className="text-[#f0ede8] text-xs font-semibold leading-snug">{alloc.charity.what_100_buys}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Share card */}
            <div
              className={`rounded-3xl overflow-hidden transition-all duration-700 delay-600 ${resultsVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"}`}
              data-testid="share-card"
            >
              {/* Card preview */}
              <div className="flex justify-center mb-4">
                <div style={{ transform: "scale(0.88)", transformOrigin: "top center" }}>
                  <ShareableImpactCard ref={cardRef} amount={amount} allocation={allocation} />
                </div>
              </div>

              {/* Action buttons */}
              <div className="bg-[#181818] border border-[#282828] rounded-3xl p-8 text-center">
                <h3 className="font-display text-2xl font-bold text-white mb-2">Share your portfolio</h3>
                <p className="text-white/60 text-sm mb-6">Show others how evidence-based giving works</p>
                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                  <button
                    onClick={handleDownload}
                    disabled={downloading}
                    data-testid="download-card-btn"
                    className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#c9a84c] text-[#1a4731] font-bold rounded-xl hover:bg-[#e0c068] transition-all disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {downloading ? (
                      <><RefreshCw className="w-4 h-4 animate-spin" /> Generating…</>
                    ) : (
                      <><Download className="w-4 h-4" /> Download Card</>
                    )}
                  </button>
                  <button
                    onClick={handleShare}
                    data-testid="share-btn"
                    className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-white/10 border border-white/20 text-white font-semibold rounded-xl hover:bg-white/20 transition-all"
                  >
                    {copied ? <><Check className="w-4 h-4" /> Copied!</> : <><Share2 className="w-4 h-4" /> Copy shareable summary</>}
                  </button>
                  <button
                    onClick={() => { setStep(1); setResultsVisible(false); }}
                    className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-white/10 border border-white/20 text-white font-semibold rounded-xl hover:bg-white/20 transition-all"
                  >
                    <RefreshCw className="w-4 h-4" /> Try different amount
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

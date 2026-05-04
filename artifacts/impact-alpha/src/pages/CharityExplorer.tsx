import { useState, useMemo, useEffect, useRef, useCallback } from "react";
import { Search, X, Plus, BarChart2, ArrowRight, Trophy, Zap, ChevronDown } from "lucide-react";
import charities from "@/data/charities.json";

type Charity = typeof charities[0];
type SortMode = "sroi" | "impact" | "overhead" | "cost" | "evidence";
type ConfidenceLevel = "High" | "Medium" | "Estimated";

const CAUSE_AREAS = ["All", "Global Health", "Food Security", "Education", "Climate", "Animal Welfare", "Cash Transfers", "Mental Health", "Social Services"];
const SORT_OPTIONS: { value: SortMode; label: string }[] = [
  { value: "sroi", label: "Impact Multiplier" },
  { value: "impact", label: "Highest Impact" },
  { value: "cost", label: "Lowest Cost" },
  { value: "overhead", label: "Lowest Overhead" },
  { value: "evidence", label: "Most Evidence" },
];
const EVIDENCE_ORDER: Record<ConfidenceLevel, number> = { High: 0, Medium: 1, Estimated: 2 };

function getSROIStyle(multiplier: number): { badge: string; barColor: string } {
  if (multiplier >= 20) return { badge: "sroi-badge", barColor: "#c9a84c" };
  if (multiplier >= 10) return { badge: "sroi-badge-mid", barColor: "#4caf82" };
  if (multiplier >= 1) return { badge: "sroi-badge-neutral", barColor: "#383838" };
  return { badge: "sroi-badge-red", barColor: "#e05252" };
}

function getSROILabel(multiplier: number): string {
  if (multiplier === 0) return "<1×";
  return `${multiplier}×`;
}

function AnimatedBar({ pct, color = "#c9a84c", delay = 0 }: { pct: number; color?: string; delay?: number }) {
  const [width, setWidth] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const animated = useRef(false);
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !animated.current) {
        animated.current = true;
        setTimeout(() => setWidth(pct), delay);
      }
    }, { threshold: 0.3 });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, [pct, delay]);
  return (
    <div ref={ref} className="w-full h-1.5 ia-bar-track">
      <div
        className="h-full rounded-full transition-all duration-700 ease-out"
        style={{ width: `${width}%`, backgroundColor: color }}
      />
    </div>
  );
}

function InitialCircle({ name }: { name: string }) {
  const colors: [string, string][] = [
    ["#c9a84c", "rgba(201,168,76,0.15)"],
    ["#4caf82", "rgba(76,175,130,0.12)"],
    ["#6b8ed4", "rgba(107,142,212,0.15)"],
    ["#c9a84c", "rgba(201,168,76,0.1)"],
    ["#a06cd5", "rgba(160,108,213,0.12)"],
    ["#e05252", "rgba(224,82,82,0.1)"],
  ];
  const idx = (name.charCodeAt(0) + name.charCodeAt(name.length - 1)) % colors.length;
  const [color, bg] = colors[idx];
  return (
    <div
      className="w-9 h-9 rounded-xl flex items-center justify-center text-sm font-medium flex-shrink-0"
      style={{ backgroundColor: bg, color, border: `1px solid ${color}25` }}
    >
      {name.charAt(0)}
    </div>
  );
}

function ConfidenceBadge({ level }: { level: string }) {
  const styles: Record<string, string> = {
    High: "bg-[rgba(76,175,130,0.12)] text-[#4caf82]",
    Medium: "bg-[rgba(201,168,76,0.12)] text-[#c9a84c]",
    Estimated: "bg-[rgba(255,255,255,0.06)] text-[rgba(240,237,232,0.4)]",
  };
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium ${styles[level] || styles["Estimated"]}`}>
      {level}
    </span>
  );
}

function formatCostPerOutcome(cost: number, unit: string): string {
  if (cost < 10) return `$${cost.toFixed(2)} / ${unit}`;
  if (cost < 1000) return `$${Math.round(cost).toLocaleString()} / ${unit}`;
  if (cost < 1000000) return `$${(cost / 1000).toFixed(1)}K / ${unit}`;
  return `$${(cost / 1000000).toFixed(1)}M / ${unit}`;
}

/* ─── Charity Modal ─────────────────────────────────────────────────── */
function CharityModal({ charity, onClose }: { charity: Charity; onClose: () => void }) {
  const sroi = getSROIStyle(charity.sroi_multiplier ?? 0);
  const label = getSROILabel(charity.sroi_multiplier ?? 0);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" data-testid="charity-modal">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <div className="relative rounded-2xl shadow-2xl max-w-lg w-full max-h-[92vh] overflow-y-auto animate-fade-in-scale"
        style={{ background: "#181818", border: "1px solid #282828" }}>
        <div className="sticky top-0 rounded-t-2xl px-6 pt-6 pb-5 border-b border-[#282828]" style={{ background: "#181818" }}>
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <InitialCircle name={charity.name} />
              <div>
                <h2 className="font-display text-xl text-[#f0ede8]">{charity.name}</h2>
                <span className="inline-block mt-1 px-2.5 py-0.5 text-[10px] font-medium rounded-full"
                  style={{ background: "rgba(255,255,255,0.06)", color: "rgba(240,237,232,0.5)", border: "1px solid rgba(255,255,255,0.08)" }}>
                  {charity.cause_area}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className={`px-3 py-1.5 rounded-xl text-xl ${sroi.badge}`}>{label}</div>
              <button
                onClick={onClose}
                className="text-[rgba(240,237,232,0.3)] hover:text-[#f0ede8] p-1.5 rounded-xl transition-colors hover:bg-white/5"
                data-testid="modal-close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        <div className="p-6 space-y-5">
          <div className="rounded-xl p-5" style={{ background: "rgba(201,168,76,0.08)", border: "1px solid rgba(201,168,76,0.2)" }}>
            <p className="text-[10px] font-bold uppercase tracking-widest text-[#c9a84c] mb-2">What your $100 actually buys</p>
            <p className="text-[#f0ede8] font-medium text-base leading-snug">{charity.what_100_buys}</p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {[
              { label: "Cost Per Outcome", value: formatCostPerOutcome(charity.cost_per_outcome, charity.outcome_unit), color: "#c9a84c" },
              { label: "Program Spend", value: `${charity.program_spend_pct}%`, color: "#c9a84c" },
              { label: "Annual Budget", value: `$${charity.annual_budget >= 1e9 ? `${(charity.annual_budget / 1e9).toFixed(1)}B` : `${(charity.annual_budget / 1e6).toFixed(0)}M`}`, color: "rgba(240,237,232,0.6)" },
              { label: "Evidence Quality", value: null, badge: charity.confidence },
            ].map((item, i) => (
              <div key={i} className="rounded-xl p-4" style={{ background: "#202020", border: "1px solid #282828" }}>
                <p className="text-[10px] font-bold uppercase tracking-wider text-[rgba(240,237,232,0.3)] mb-2">{item.label}</p>
                {item.badge ? (
                  <ConfidenceBadge level={item.badge} />
                ) : (
                  <p className="font-display text-lg" style={{ color: item.color }}>{item.value}</p>
                )}
                {item.label === "Program Spend" && (
                  <div className="mt-2">
                    <AnimatedBar pct={charity.program_spend_pct} color="#c9a84c" />
                  </div>
                )}
              </div>
            ))}
          </div>

          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-[rgba(240,237,232,0.3)] mb-2">Mission</p>
            <p className="text-[rgba(240,237,232,0.5)] text-sm leading-relaxed">{charity.impact_description}</p>
          </div>

          <div className="rounded-xl p-5" style={{ background: "rgba(76,175,130,0.07)", border: "1px solid rgba(76,175,130,0.2)" }}>
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#4caf82] mb-2">Why this rating?</p>
            <p className="text-[rgba(240,237,232,0.55)] text-sm leading-relaxed">{charity.short_reasoning}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── Comparison Modal ──────────────────────────────────────────────── */
function ComparisonModal({ charities: selected, onClose }: { charities: Charity[]; onClose: () => void }) {
  if (selected.length < 2) return null;
  const winnerIdx = selected.reduce((best, c, i) =>
    (c.sroi_multiplier ?? 0) > (selected[best].sroi_multiplier ?? 0) ? i : best
  , 0);

  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = ""; };
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" data-testid="comparison-modal">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <div className="relative rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto animate-fade-in-scale"
        style={{ background: "#181818", border: "1px solid #282828" }}>
        <div className="sticky top-0 rounded-t-2xl px-6 pt-6 pb-4 border-b border-[#282828]" style={{ background: "#181818" }}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BarChart2 className="w-5 h-5 text-[#c9a84c]" />
              <h2 className="font-display text-xl text-[#f0ede8]">Side-by-Side Comparison</h2>
            </div>
            <button onClick={onClose} className="text-[rgba(240,237,232,0.3)] hover:text-[#f0ede8] p-1.5 rounded-xl transition-colors hover:bg-white/5">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-6">
          <div className={`grid gap-4 ${selected.length === 2 ? "grid-cols-2" : "grid-cols-3"}`}>
            {selected.map((c, i) => {
              const isWinner = i === winnerIdx;
              const sroi = getSROIStyle(c.sroi_multiplier ?? 0);
              const label = getSROILabel(c.sroi_multiplier ?? 0);
              return (
                <div
                  key={c.id}
                  className="rounded-xl overflow-hidden"
                  style={{
                    border: isWinner ? "1px solid rgba(201,168,76,0.35)" : "1px solid #282828",
                    background: isWinner ? "rgba(201,168,76,0.04)" : "#202020",
                  }}
                >
                  {isWinner && (
                    <div className="px-3 py-2 flex items-center justify-center gap-1.5" style={{ background: "rgba(201,168,76,0.1)" }}>
                      <Trophy className="w-3.5 h-3.5 text-[#c9a84c]" />
                      <span className="text-[#c9a84c] text-[10px] font-bold uppercase tracking-wider">Best Value</span>
                    </div>
                  )}
                  <div className="p-4">
                    <div className="flex items-center gap-2 mb-3">
                      <InitialCircle name={c.name} />
                      <div className="min-w-0 flex-1">
                        <h3 className="font-medium text-[#f0ede8] text-xs leading-tight line-clamp-2">{c.name}</h3>
                        <span className="inline-block mt-0.5 text-[10px] text-[rgba(240,237,232,0.4)]">{c.cause_area}</span>
                      </div>
                      <div className={`shrink-0 px-2 py-1 rounded-lg text-sm ${sroi.badge}`}>{label}</div>
                    </div>

                    <div className="rounded-lg p-3 mb-3" style={{ background: "rgba(201,168,76,0.07)", border: "1px solid rgba(201,168,76,0.15)" }}>
                      <p className="text-[9px] font-bold uppercase tracking-widest text-[#c9a84c] mb-1">Your $100 buys</p>
                      <p className="text-[#f0ede8] text-xs font-medium leading-snug">{c.what_100_buys}</p>
                    </div>

                    <div className="space-y-3">
                      <div>
                        <p className="text-[9px] font-bold uppercase tracking-wider text-[rgba(240,237,232,0.3)] mb-0.5">Cost Per Outcome</p>
                        <p className="text-[#c9a84c] font-medium text-sm">{formatCostPerOutcome(c.cost_per_outcome, c.outcome_unit)}</p>
                      </div>
                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <p className="text-[9px] font-bold uppercase tracking-wider text-[rgba(240,237,232,0.3)]">Program Spend</p>
                          <p className="text-[#c9a84c] font-medium text-sm">{c.program_spend_pct}%</p>
                        </div>
                        <AnimatedBar pct={c.program_spend_pct} color="#c9a84c" />
                      </div>
                      <div>
                        <p className="text-[9px] font-bold uppercase tracking-wider text-[rgba(240,237,232,0.3)] mb-1">Evidence Quality</p>
                        <ConfidenceBadge level={c.confidence} />
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-6 rounded-xl p-5" style={{ background: "rgba(201,168,76,0.07)", border: "1px solid rgba(201,168,76,0.2)" }}>
            <div className="flex items-start gap-3">
              <Trophy className="w-5 h-5 text-[#c9a84c] mt-0.5 shrink-0" />
              <div>
                <p className="font-medium text-[#c9a84c] text-sm">Best value: {selected[winnerIdx].name}</p>
                <p className="text-[rgba(240,237,232,0.5)] text-sm mt-1 leading-relaxed">{selected[winnerIdx].short_reasoning}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── Charity Card ──────────────────────────────────────────────────── */
function CharityCard({
  charity,
  onViewDetails,
  onToggleCompare,
  isCompared,
  index,
}: {
  charity: Charity;
  onViewDetails: () => void;
  onToggleCompare: () => void;
  isCompared: boolean;
  index: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const triggered = useRef(false);
  const sroi = getSROIStyle(charity.sroi_multiplier ?? 0);
  const label = getSROILabel(charity.sroi_multiplier ?? 0);

  useEffect(() => {
    const obs = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !triggered.current) {
          triggered.current = true;
          setTimeout(() => setVisible(true), (index % 4) * 60);
        }
      },
      { threshold: 0.06 }
    );
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, [index]);

  return (
    <div
      ref={ref}
      onClick={onViewDetails}
      className={`group flex flex-col rounded-2xl cursor-pointer ia-card ia-card-hover transition-all duration-500 ease-out ${
        visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
      } ${isCompared ? "ring-1 ring-[#c9a84c]/40" : ""}`}
      style={{
        borderColor: isCompared ? "rgba(201,168,76,0.4)" : undefined,
      }}
      data-testid={`charity-card-${charity.id}`}
    >
      <div className="p-5 flex flex-col gap-4 flex-1">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <InitialCircle name={charity.name} />
            <div className="min-w-0">
              <h3 className="font-medium text-[#f0ede8] text-sm leading-tight line-clamp-2">{charity.name}</h3>
              <span className="inline-block mt-1 px-2 py-0.5 text-[10px] rounded-full"
                style={{ background: "rgba(255,255,255,0.05)", color: "rgba(240,237,232,0.4)", border: "1px solid rgba(255,255,255,0.07)" }}>
                {charity.cause_area}
              </span>
            </div>
          </div>
          <button
            onClick={(e) => { e.stopPropagation(); onToggleCompare(); }}
            title={isCompared ? "Remove from comparison" : "Add to comparison"}
            className={`shrink-0 w-7 h-7 rounded-lg flex items-center justify-center transition-all ${
              isCompared
                ? "bg-[#c9a84c] text-[#0c0c0c]"
                : "bg-[rgba(255,255,255,0.05)] text-[rgba(240,237,232,0.3)] hover:bg-[rgba(201,168,76,0.15)] hover:text-[#c9a84c]"
            }`}
            data-testid={`compare-${charity.id}`}
          >
            {isCompared ? <X className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
          </button>
        </div>

        <div className="flex items-center justify-between">
          <div className={`px-3 py-1.5 rounded-xl text-2xl ${sroi.badge}`}>{label}</div>
          <span className="text-[rgba(240,237,232,0.3)] text-[10px]">impact vs avg</span>
        </div>

        <p className="text-[rgba(240,237,232,0.45)] text-xs leading-snug line-clamp-2">{charity.what_100_buys}</p>

        <div className="flex items-center justify-between text-xs pt-1 border-t border-[#282828]">
          <span className="text-[rgba(240,237,232,0.25)]">Click to see details</span>
          <ArrowRight className="w-3.5 h-3.5 text-[rgba(240,237,232,0.25)] group-hover:text-[#c9a84c] group-hover:translate-x-0.5 transition-all" />
        </div>
      </div>
    </div>
  );
}

/* ─── Compare Sticky Bar ─────────────────────────────────────────────── */
function CompareStickyBar({ compared, onOpenModal, onClear }: { compared: Charity[]; onOpenModal: () => void; onClear: () => void }) {
  if (compared.length === 0) return null;
  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-2rem)] max-w-xl animate-fade-in-up">
      <div className="rounded-full shadow-2xl px-5 py-3 flex items-center gap-4" style={{ background: "#181818", border: "1px solid #383838" }}>
        <Zap className="w-4 h-4 text-[#c9a84c] shrink-0" />
        <div className="flex-1 min-w-0">
          <p className="text-xs font-medium text-[#f0ede8]">{compared.length} selected for comparison</p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button onClick={onClear} className="text-[rgba(240,237,232,0.4)] hover:text-[#f0ede8] text-xs px-3 py-1.5 rounded-full hover:bg-white/5 transition-colors">
            Clear
          </button>
          {compared.length >= 2 && (
            <button
              onClick={onOpenModal}
              data-testid="compare-btn"
              className="btn-pill btn-pill-gold flex items-center gap-1.5 px-4 py-2 text-sm"
            >
              <BarChart2 className="w-4 h-4" />
              Compare
            </button>
          )}
          {compared.length < 2 && (
            <span className="text-[rgba(240,237,232,0.3)] text-xs">Add {2 - compared.length} more</span>
          )}
        </div>
      </div>
    </div>
  );
}

/* ─── Main Page ──────────────────────────────────────────────────────── */
export default function CharityExplorer() {
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");
  const [sortMode, setSortMode] = useState<SortMode>("sroi");
  const [selectedCharity, setSelectedCharity] = useState<Charity | null>(null);
  const [showSortDropdown, setShowSortDropdown] = useState(false);
  const [comparedIds, setComparedIds] = useState<Set<string>>(new Set());
  const [showComparisonModal, setShowComparisonModal] = useState(false);

  const toggleCompare = useCallback((charity: Charity) => {
    setComparedIds((prev) => {
      const next = new Set(prev);
      if (next.has(charity.id)) { next.delete(charity.id); }
      else if (next.size < 3) { next.add(charity.id); }
      return next;
    });
  }, []);

  const comparedCharities = useMemo(() => charities.filter((c) => comparedIds.has(c.id)) as Charity[], [comparedIds]);

  const filtered = useMemo(() => {
    let list = [...charities] as Charity[];
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter((c) =>
        c.name.toLowerCase().includes(q) ||
        c.cause_area.toLowerCase().includes(q) ||
        c.impact_description.toLowerCase().includes(q) ||
        c.what_100_buys.toLowerCase().includes(q)
      );
    }
    if (activeFilter !== "All") list = list.filter((c) => c.cause_area === activeFilter);
    switch (sortMode) {
      case "sroi": list.sort((a, b) => (b.sroi_multiplier ?? 0) - (a.sroi_multiplier ?? 0)); break;
      case "impact": list.sort((a, b) => b.impact_score - a.impact_score); break;
      case "cost": list.sort((a, b) => a.cost_per_outcome - b.cost_per_outcome); break;
      case "overhead": list.sort((a, b) => a.overhead_pct - b.overhead_pct); break;
      case "evidence": list.sort((a, b) =>
        EVIDENCE_ORDER[a.confidence as ConfidenceLevel] - EVIDENCE_ORDER[b.confidence as ConfidenceLevel]
      ); break;
    }
    return list;
  }, [search, activeFilter, sortMode]);

  return (
    <div className="min-h-screen bg-[#0c0c0c]" data-testid="charity-explorer">
      <div className="border-b border-[#282828] bg-[#0c0c0c]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <p className="text-[#c9a84c] text-xs font-medium uppercase tracking-widest mb-3">Impact Database</p>
          <h1 className="font-display text-[#f0ede8] mb-3" style={{ fontSize: "clamp(2.2rem,5vw,3.5rem)" }}>Charity Explorer</h1>
          <p className="text-[rgba(240,237,232,0.5)] text-lg max-w-2xl leading-relaxed">
            Browse {charities.length} charities ranked by real cost-per-outcome data. Click any card to see the full breakdown.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[rgba(240,237,232,0.3)]" />
            <input
              type="text"
              placeholder="Search charities, causes..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 text-sm rounded-full border border-[#282828] bg-[#181818] text-[#f0ede8] placeholder-[rgba(240,237,232,0.3)] focus:border-[#c9a84c]/40 focus:outline-none focus:ring-1 focus:ring-[#c9a84c]/20 transition-all"
              data-testid="search-input"
            />
            {search && (
              <button onClick={() => setSearch("")} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[rgba(240,237,232,0.3)] hover:text-[#f0ede8] transition-colors">
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="relative">
            <button
              onClick={() => setShowSortDropdown(!showSortDropdown)}
              className="flex items-center gap-2 px-4 py-2.5 text-sm rounded-full border border-[#282828] bg-[#181818] text-[rgba(240,237,232,0.6)] hover:border-[#383838] hover:text-[#f0ede8] transition-all"
              data-testid="sort-button"
            >
              Sort: {SORT_OPTIONS.find((o) => o.value === sortMode)?.label}
              <ChevronDown className="w-4 h-4" />
            </button>
            {showSortDropdown && (
              <div className="absolute right-0 top-full mt-2 w-48 rounded-xl border border-[#282828] overflow-hidden z-30" style={{ background: "#181818" }}>
                {SORT_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    onClick={() => { setSortMode(opt.value); setShowSortDropdown(false); }}
                    className={`w-full text-left px-4 py-2.5 text-sm transition-colors ${
                      sortMode === opt.value
                        ? "text-[#c9a84c] bg-[rgba(201,168,76,0.08)]"
                        : "text-[rgba(240,237,232,0.5)] hover:text-[#f0ede8] hover:bg-white/5"
                    }`}
                    data-testid={`sort-option-${opt.value}`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mb-8">
          {CAUSE_AREAS.map((area) => (
            <button
              key={area}
              onClick={() => setActiveFilter(area)}
              className={`px-4 py-1.5 rounded-full text-sm transition-all ${
                activeFilter === area
                  ? "bg-[#f0ede8] text-[#0c0c0c] font-medium"
                  : "bg-[#181818] text-[rgba(240,237,232,0.4)] hover:text-[#f0ede8] border border-[#282828] hover:border-[#383838]"
              }`}
              data-testid={`filter-${area.toLowerCase().replace(/\s+/g, "-")}`}
            >
              {area}
            </button>
          ))}
        </div>

        <p className="text-sm text-[rgba(240,237,232,0.3)] mb-6">
          {filtered.length} {filtered.length === 1 ? "charity" : "charities"}
          {activeFilter !== "All" && ` in ${activeFilter}`}
          {search && ` matching "${search}"`}
        </p>

        {filtered.length === 0 ? (
          <div className="text-center py-24">
            <p className="text-[rgba(240,237,232,0.3)] text-base">No charities match your search.</p>
            <button
              onClick={() => { setSearch(""); setActiveFilter("All"); }}
              className="mt-4 text-[#c9a84c] text-sm font-medium hover:underline"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filtered.map((charity, i) => (
              <CharityCard
                key={charity.id}
                charity={charity}
                onViewDetails={() => setSelectedCharity(charity)}
                onToggleCompare={() => toggleCompare(charity)}
                isCompared={comparedIds.has(charity.id)}
                index={i}
              />
            ))}
          </div>
        )}
      </div>

      {selectedCharity && (
        <CharityModal charity={selectedCharity} onClose={() => setSelectedCharity(null)} />
      )}
      {showComparisonModal && (
        <ComparisonModal charities={comparedCharities} onClose={() => setShowComparisonModal(false)} />
      )}
      <CompareStickyBar
        compared={comparedCharities}
        onOpenModal={() => setShowComparisonModal(true)}
        onClear={() => setComparedIds(new Set())}
      />
    </div>
  );
}

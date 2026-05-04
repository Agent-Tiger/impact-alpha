import { forwardRef } from "react";

type Charity = {
  id: string;
  name: string;
  cause_area: string;
  program_spend_pct: number;
  cost_per_outcome: number;
  outcome_unit: string;
};

const CHART_COLORS = ["#1a4731", "#c9a84c", "#2d6b4f", "#e0c068", "#3d8c65", "#f0d080"];

function formatAmount(n: number): string {
  if (n >= 1000) return `$${(n / 1000).toFixed(1)}K`;
  return `$${n.toLocaleString()}`;
}

function getImpactStatement(charity: Charity, amount: number): string {
  const programDollars = Math.round(amount * charity.program_spend_pct / 100);
  const units = Math.max(1, Math.round(programDollars / charity.cost_per_outcome));
  const statements: Record<string, string> = {
    "against-malaria-foundation": `${Math.max(1, Math.round(programDollars / 5))} malaria nets`,
    "malaria-consortium": `${units} children protected`,
    "helen-keller-international": `${Math.max(1, Math.round(programDollars / 1))} Vitamin A doses`,
    "new-incentives": `${Math.max(1, Math.round(programDollars / 15))} children vaccinated`,
    "givedirectly": `$${Math.round(programDollars)} in cash transfers`,
    "deworm-the-world": `${Math.max(1, Math.round(programDollars / 1.4))} children dewormed`,
    "fred-hollows-foundation": `${Math.max(1, Math.round(programDollars / 25))} sights restored`,
    "strongminds": `${Math.max(1, Math.round(programDollars / 62))} months depression-free`,
    "pratham": `${Math.max(1, Math.round(programDollars / 40))} children gain literacy`,
    "the-humane-league": `${Math.max(100, Math.round(programDollars / 0.01)).toLocaleString()} animals helped`,
    "clean-air-task-force": `~${Math.max(1, Math.round(programDollars))} tonnes CO₂ avoided`,
    "action-against-hunger": `${Math.max(1, Math.round(programDollars / 200))} children treated`,
    "sightsavers": `${Math.max(1, Math.round(programDollars / 30))} sights protected`,
    "sci-foundation": `${Math.max(1, Math.round(programDollars / 2))} treated for parasites`,
    "dispensers-for-safe-water": `${Math.max(1, Math.round(programDollars / 4))} years safe water`,
    "village-enterprise": `${Math.max(1, Math.round(programDollars / 750))} families start businesses`,
    "brac": `${Math.max(1, Math.round(programDollars / 600))} families lifted`,
    "friendship-bench": `${Math.max(1, Math.round(programDollars / 180))} treated for depression`,
  };
  return statements[charity.id] || `~${Math.max(1, units)} people helped`;
}

function DonutChart({ data, colors }: { data: { value: number; name: string }[]; colors: string[] }) {
  const size = 160;
  const cx = size / 2;
  const cy = size / 2;
  const outerR = 72;
  const innerR = 44;
  const total = data.reduce((s, d) => s + d.value, 0);
  const gap = 0.04;

  let cursor = -Math.PI / 2;
  const slices = data.map((d, i) => {
    const fraction = d.value / total;
    const sweep = fraction * Math.PI * 2 - gap;
    const startAngle = cursor + gap / 2;
    const endAngle = startAngle + sweep;
    cursor += fraction * Math.PI * 2;

    const x1 = cx + outerR * Math.cos(startAngle);
    const y1 = cy + outerR * Math.sin(startAngle);
    const x2 = cx + outerR * Math.cos(endAngle);
    const y2 = cy + outerR * Math.sin(endAngle);
    const ix1 = cx + innerR * Math.cos(endAngle);
    const iy1 = cy + innerR * Math.sin(endAngle);
    const ix2 = cx + innerR * Math.cos(startAngle);
    const iy2 = cy + innerR * Math.sin(startAngle);
    const large = sweep > Math.PI ? 1 : 0;

    return (
      <path
        key={i}
        d={`M${x1},${y1} A${outerR},${outerR} 0 ${large},1 ${x2},${y2} L${ix1},${iy1} A${innerR},${innerR} 0 ${large},0 ${ix2},${iy2} Z`}
        fill={colors[i % colors.length]}
      />
    );
  });

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      {slices}
    </svg>
  );
}

interface Props {
  amount: number;
  allocation: { charity: Charity; amount: number }[];
}

const ShareableImpactCard = forwardRef<HTMLDivElement, Props>(function ShareableImpactCard(
  { amount, allocation },
  ref
) {
  const avgProgramSpend = 0.46;
  const portfolioProgramSpend = allocation.length
    ? allocation.reduce((s, a) => s + a.charity.program_spend_pct / 100 * a.amount, 0) / amount
    : 0.88;
  const multiplier = portfolioProgramSpend / avgProgramSpend;
  const pieData = allocation.map((a) => ({ name: a.charity.name, value: a.amount }));
  const today = new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });

  return (
    <div
      ref={ref}
      style={{
        width: 600,
        background: "linear-gradient(160deg, #0e2a1d 0%, #1a4731 55%, #0e2a1d 100%)",
        borderRadius: 24,
        padding: 0,
        overflow: "hidden",
        fontFamily: "'Inter', 'Segoe UI', sans-serif",
      }}
    >
      {/* Header */}
      <div style={{ padding: "28px 32px 20px", borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{
              width: 36, height: 36, borderRadius: 10,
              background: "rgba(201,168,76,0.2)",
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#c9a84c" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="12" y1="1" x2="12" y2="23" /><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
              </svg>
            </div>
            <span style={{ color: "#fff", fontWeight: 800, fontSize: 18, letterSpacing: "-0.3px" }}>ImpactAlpha</span>
          </div>
          <span style={{ color: "rgba(255,255,255,0.45)", fontSize: 12 }}>{today}</span>
        </div>
        <div style={{ marginTop: 16 }}>
          <p style={{ color: "rgba(255,255,255,0.5)", fontSize: 11, fontWeight: 700, letterSpacing: "1.5px", textTransform: "uppercase", marginBottom: 4 }}>
            My Giving Portfolio
          </p>
          <p style={{ color: "#c9a84c", fontSize: 38, fontWeight: 900, lineHeight: 1, margin: 0 }}>
            {formatAmount(amount)}
          </p>
          <p style={{ color: "rgba(255,255,255,0.55)", fontSize: 13, marginTop: 4 }}>
            split across {allocation.length} evidence-based charities
          </p>
        </div>
      </div>

      {/* Chart + Allocation */}
      <div style={{ padding: "20px 32px", display: "flex", gap: 24, alignItems: "center" }}>
        <div style={{ flexShrink: 0 }}>
          <DonutChart data={pieData} colors={CHART_COLORS} />
        </div>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 10 }}>
          {allocation.map((alloc, i) => {
            const pct = Math.round((alloc.amount / amount) * 100);
            return (
              <div key={alloc.charity.id}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 3 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
                    <div style={{ width: 9, height: 9, borderRadius: "50%", background: CHART_COLORS[i % CHART_COLORS.length], flexShrink: 0 }} />
                    <span style={{ color: "#fff", fontSize: 12, fontWeight: 700, lineHeight: 1.2 }}>{alloc.charity.name}</span>
                  </div>
                  <span style={{ color: "#c9a84c", fontSize: 12, fontWeight: 800, flexShrink: 0, marginLeft: 8 }}>{formatAmount(alloc.amount)}</span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <div style={{ flex: 1, height: 4, background: "rgba(255,255,255,0.1)", borderRadius: 4, overflow: "hidden" }}>
                    <div style={{ width: `${pct}%`, height: "100%", background: CHART_COLORS[i % CHART_COLORS.length], borderRadius: 4 }} />
                  </div>
                  <span style={{ color: "rgba(255,255,255,0.45)", fontSize: 10, fontWeight: 600, minWidth: 26, textAlign: "right" }}>{pct}%</span>
                </div>
                <p style={{ color: "rgba(255,255,255,0.5)", fontSize: 10, marginTop: 2, marginLeft: 16 }}>
                  {getImpactStatement(alloc.charity, alloc.amount)}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Multiplier banner */}
      <div style={{
        margin: "0 32px 24px",
        background: "rgba(201,168,76,0.12)",
        border: "1px solid rgba(201,168,76,0.25)",
        borderRadius: 14,
        padding: "14px 20px",
        display: "flex",
        alignItems: "center",
        gap: 12,
      }}>
        <div style={{
          width: 40, height: 40, borderRadius: 10,
          background: "rgba(201,168,76,0.2)",
          display: "flex", alignItems: "center", justifyContent: "center",
          flexShrink: 0,
        }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#c9a84c" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" /><polyline points="16 7 22 7 22 13" />
          </svg>
        </div>
        <div>
          <p style={{ color: "#c9a84c", fontSize: 20, fontWeight: 900, margin: 0, lineHeight: 1 }}>
            {multiplier.toFixed(1)}× more impact
          </p>
          <p style={{ color: "rgba(255,255,255,0.5)", fontSize: 11, margin: "3px 0 0" }}>
            vs. average US charity — more of your money reaches programs
          </p>
        </div>
      </div>

      {/* Footer */}
      <div style={{
        borderTop: "1px solid rgba(255,255,255,0.08)",
        padding: "14px 32px",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
      }}>
        <p style={{ color: "rgba(255,255,255,0.3)", fontSize: 11, margin: 0 }}>
          Built with evidence-based research
        </p>
        <p style={{ color: "rgba(255,255,255,0.4)", fontSize: 11, fontWeight: 700, margin: 0, letterSpacing: "0.5px" }}>
          impactalpha.com
        </p>
      </div>
    </div>
  );
});

export default ShareableImpactCard;

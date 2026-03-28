"use client";

import { useState, useEffect, useCallback } from "react";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { Trophy, BrainCircuit, TrendingUp } from "lucide-react";
import api from "@/lib/api";

interface Category {
  name: string;
  revenue: number;
  orders: number;
  percentage: number;
}

interface CategoryResponse {
  categories: Category[];
  totalRevenue: number;
  topCategory: Category;
  insights: string[];
}

// Amazon-style vibrant palette
const PALETTE = [
  "#FF9900","#146eb4","#00a8e1","#7c3aed","#059669",
  "#dc2626","#d97706","#2563eb","#9333ea","#0891b2",
  "#16a34a","#ea580c","#4f46e5","#be185d","#0f766e"
];

function fmtRev(n: number) {
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(2)}M`;
  if (n >= 1_000)     return `$${(n / 1_000).toFixed(1)}k`;
  return `$${n}`;
}

// Custom center label
function CenterLabel({ cx, cy, total }: { cx: number; cy: number; total: number }) {
  return (
    <g>
      <text x={cx} y={cy - 10} textAnchor="middle" fill="#f8fafc" fontSize="11" fontWeight="500" opacity={0.6}>Total Revenue</text>
      <text x={cx} y={cy + 12} textAnchor="middle" fill="#FF9900" fontSize="18" fontWeight="800">{fmtRev(total)}</text>
    </g>
  );
}

export default function CategoryChart() {
  const [data, setData]         = useState<CategoryResponse | null>(null);
  const [isMounted, setMounted] = useState(false);
  const [showAll, setShowAll]   = useState(false);
  const [showMode, setMode]     = useState<"revenue" | "percent">("revenue");
  const [active, setActive]     = useState<string | null>(null);

  const load = useCallback((all: boolean) => {
    const limit = all ? 0 : 5;
    api.get(`/api/dashboard/category-sales?limit=${limit}`)
      .then(r => setData(r.data))
      .catch(e => console.error("Category error:", e));
  }, []);

  useEffect(() => { setMounted(true); load(false); }, []);

  const handleToggle = (all: boolean) => { setShowAll(all); load(all); };

  if (!isMounted || !data) {
    return (
      <div className="w-full rounded-2xl border border-[#334155]/50 bg-[#0b1120] p-6 flex flex-col items-center justify-center min-h-[480px] text-[#94a3b8]">
        <BrainCircuit className="h-8 w-8 text-[#FF9900] animate-pulse mb-3 opacity-50" />
        <span className="animate-pulse text-sm">Loading Category Intelligence...</span>
      </div>
    );
  }

  const { categories, totalRevenue, topCategory, insights } = data;

  return (
    <div className="w-full rounded-2xl border border-[#334155]/50 bg-gradient-to-b from-[#0b1120] to-[#0f172a] p-6 backdrop-blur-xl shadow-[0_8px_40px_rgba(0,0,0,0.4)] relative overflow-hidden min-h-[480px]">
      <div className="pointer-events-none absolute -left-16 -top-16 h-56 w-56 rounded-full bg-[#FF9900]/5 blur-[80px]" />

      {/* ── HEADER ── */}
      <div className="relative z-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
        <div>
          <h3 className="text-lg font-bold text-[#f8fafc] flex items-center gap-2">
            <BrainCircuit className="h-4 w-4 text-[#FF9900]" />
            Category Revenue Intelligence
          </h3>
          <p className="text-xs text-[#64748b] mt-0.5">Revenue distribution across all product segments</p>
        </div>
        <div className="flex flex-wrap gap-2 items-center">
          {/* Top 5 / All toggle */}
          <div className="flex rounded-lg overflow-hidden border border-[#334155] text-xs font-medium">
            <button onClick={() => handleToggle(false)} className={`px-3 py-1.5 transition-colors ${!showAll ? 'bg-[#FF9900] text-[#0b1120]' : 'bg-[#1e293b]/60 text-[#94a3b8] hover:bg-[#1e293b]'}`}>Top 5</button>
            <button onClick={() => handleToggle(true)}  className={`px-3 py-1.5 transition-colors ${showAll  ? 'bg-[#FF9900] text-[#0b1120]' : 'bg-[#1e293b]/60 text-[#94a3b8] hover:bg-[#1e293b]'}`}>All</button>
          </div>
          {/* Revenue / % toggle */}
          <div className="flex rounded-lg overflow-hidden border border-[#334155] text-xs font-medium">
            <button onClick={() => setMode("revenue")}  className={`px-3 py-1.5 transition-colors ${showMode === "revenue"  ? 'bg-[#334155] text-white' : 'bg-[#1e293b]/60 text-[#94a3b8] hover:bg-[#1e293b]'}`}>$Rev</button>
            <button onClick={() => setMode("percent")}  className={`px-3 py-1.5 transition-colors ${showMode === "percent"  ? 'bg-[#334155] text-white' : 'bg-[#1e293b]/60 text-[#94a3b8] hover:bg-[#1e293b]'}`}>%</button>
          </div>
        </div>
      </div>

      {/* ── TOP CATEGORY BANNER ── */}
      {topCategory && (
        <div className="relative z-10 mb-4 flex items-center gap-3 rounded-xl border border-[#FF9900]/25 bg-[#FF9900]/8 px-4 py-3">
          <Trophy className="h-5 w-5 text-[#FF9900] flex-shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-xs text-[#FF9900] font-bold uppercase tracking-wider">Top Category</p>
            <p className="text-sm font-bold text-[#f8fafc] truncate">{topCategory.name}</p>
          </div>
          <div className="text-right flex-shrink-0">
            <p className="text-base font-black text-[#FF9900]">{fmtRev(topCategory.revenue)}</p>
            <p className="text-xs text-[#94a3b8]">{topCategory.percentage}% share</p>
          </div>
        </div>
      )}

      {/* ── DONUT CHART ── */}
      <div className="relative z-10 h-[220px] w-full mb-4" style={{ width: "100%", height: 220 }}>
        <ResponsiveContainer width="100%" height={220}>
          <PieChart>
            <Pie
              data={categories}
              cx="50%"
              cy="50%"
              innerRadius={65}
              outerRadius={95}
              paddingAngle={3}
              dataKey="revenue"
              animationDuration={1500}
              stroke="none"
              onMouseEnter={(_: any, index: number) => setActive(categories[index]?.name || null)}
              onMouseLeave={() => setActive(null)}
            >
              {categories.map((entry, i) => (
                <Cell
                  key={`cell-${i}`}
                  fill={PALETTE[i % PALETTE.length]}
                  opacity={active === null || active === entry.name ? 1 : 0.4}
                  style={{ filter: active === entry.name ? `drop-shadow(0 0 8px ${PALETTE[i % PALETTE.length]}99)` : 'none', transition: 'opacity 0.2s, filter 0.2s' }}
                />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{ backgroundColor: "#0b1120", border: "1px solid #334155", borderRadius: "0.75rem", color: "#f8fafc", boxShadow: "0 8px 30px rgba(0,0,0,0.6)", fontSize: "12px" }}
              formatter={(value: any, name: any, props: any) => [
                `${fmtRev(value || 0)} · ${props.payload.percentage}%`,
                name
              ]}
            />
            {/* Center text via label */}
            {(() => {
              // Render center text using custom activeShape workaround via foreignObject-like label
              return null;
            })()}
          </PieChart>
        </ResponsiveContainer>
        {/* Center overlay text */}
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-[10px] text-[#64748b] uppercase tracking-wider">Total</span>
          <span className="text-lg font-black text-[#FF9900]">{fmtRev(totalRevenue)}</span>
        </div>
      </div>

      {/* ── LEGEND ── */}
      <div className="relative z-10 mb-4 max-h-[160px] overflow-y-auto pr-1 space-y-1.5 scrollbar-thin">
        {categories.map((cat, i) => (
          <div
            key={cat.name}
            className={`flex items-center gap-2.5 rounded-lg px-3 py-2 cursor-pointer transition-all ${active === cat.name ? 'bg-[#1e293b]/80 border border-[#334155]' : 'hover:bg-[#1e293b]/40'}`}
            onMouseEnter={() => setActive(cat.name)}
            onMouseLeave={() => setActive(null)}
          >
            <span className="h-3 w-3 flex-shrink-0 rounded-full" style={{ backgroundColor: PALETTE[i % PALETTE.length] }} />
            <span className="flex-1 text-xs text-[#cbd5e1] truncate font-medium">{cat.name}</span>
            <span className="text-xs font-bold text-[#f8fafc]">
              {showMode === "revenue" ? fmtRev(cat.revenue) : `${cat.percentage}%`}
            </span>
            <span className="text-[10px] text-[#64748b] w-8 text-right">
              {showMode === "revenue" ? `${cat.percentage}%` : fmtRev(cat.revenue)}
            </span>
          </div>
        ))}
      </div>

      {/* ── AI INSIGHTS ── */}
      <div className="relative z-10 rounded-xl border border-[#334155]/50 bg-[#1e293b]/20 p-3.5">
        <h4 className="text-[10px] font-bold text-[#FF9900] uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
          <BrainCircuit className="h-3 w-3" /> AI Category Insights
        </h4>
        <div className="space-y-1.5">
          {insights.map((insight, i) => (
            <div key={i} className="flex items-start gap-2">
              <span className="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-[#FF9900]" />
              <p className="text-xs text-[#94a3b8] leading-relaxed">{insight}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

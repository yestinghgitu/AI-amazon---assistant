"use client";

import { useEffect, useState, useCallback } from "react";
import api from "@/lib/api";
import {
  TrendingUp, TrendingDown, Minus,
  AlertTriangle, Lightbulb, BarChart2,
  ArrowRight, RefreshCw, Zap, ChevronRight,
  Activity, Target, ShieldAlert, Rocket,
} from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────
type InsightType = "revenue" | "risk" | "opportunity";
type Priority    = "high" | "medium" | "low";
type Trend       = "up" | "down" | "flat";

interface Insight {
  id: string;
  type: InsightType;
  title: string;
  metric: string;
  value: string;
  reason: string;
  action: string;
  priority: Priority;
  trend: Trend;
}

interface InsightsResponse {
  insights: Insight[];
  dataSource: "live" | "demo";
  recordCount: number;
  totalRevenue?: number;
  overallGrowthPct?: number;
}

type FilterType = "all" | InsightType;

// ─── Config ────────────────────────────────────────────────────────────────────
const TYPE_CONFIG: Record<InsightType, { label: string; icon: React.ElementType; accent: string; glowColor: string; bgGradient: string }> = {
  revenue:     { label: "Revenue",     icon: BarChart2,   accent: "#FF9900",  glowColor: "rgba(255,153,0,0.15)",  bgGradient: "from-[#FF9900]/10 to-[#FF9900]/5"  },
  risk:        { label: "Risk",        icon: ShieldAlert, accent: "#f43f5e",  glowColor: "rgba(244,63,94,0.15)",  bgGradient: "from-[#f43f5e]/10 to-[#f43f5e]/5"  },
  opportunity: { label: "Opportunity", icon: Rocket,      accent: "#22d3ee",  glowColor: "rgba(34,211,238,0.15)", bgGradient: "from-[#22d3ee]/10 to-[#22d3ee]/5"  },
};

const PRIORITY_CONFIG: Record<Priority, { label: string; color: string; bg: string; border: string }> = {
  high:   { label: "High",   color: "#f43f5e", bg: "bg-[#f43f5e]/15", border: "border-[#f43f5e]/40" },
  medium: { label: "Medium", color: "#f59e0b", bg: "bg-[#f59e0b]/15", border: "border-[#f59e0b]/40" },
  low:    { label: "Low",    color: "#22c55e", bg: "bg-[#22c55e]/15", border: "border-[#22c55e]/40" },
};

// ─── Skeleton ─────────────────────────────────────────────────────────────────
function InsightSkeleton() {
  return (
    <div className="rounded-2xl border border-[#334155]/50 bg-[#0f172a]/60 p-4 animate-pulse space-y-3">
      <div className="flex items-center gap-3">
        <div className="h-10 w-10 rounded-xl bg-[#334155]/60" />
        <div className="flex-1 space-y-1.5">
          <div className="h-3 w-32 rounded bg-[#334155]/60" />
          <div className="h-2.5 w-20 rounded bg-[#334155]/40" />
        </div>
        <div className="h-5 w-14 rounded-full bg-[#334155]/50" />
      </div>
      <div className="space-y-1.5 pl-1">
        <div className="h-2 w-full rounded bg-[#334155]/40" />
        <div className="h-2 w-4/5 rounded bg-[#334155]/40" />
      </div>
      <div className="rounded-xl h-9 bg-[#334155]/30" />
    </div>
  );
}

// ─── Decision Card ────────────────────────────────────────────────────────────
function DecisionCard({ insight, onClick, isHighlighted }: { insight: Insight; onClick: () => void; isHighlighted: boolean }) {
  // Defensive guards to prevent crashes (Fixed "Cannot read properties of undefined reading 'icon'")
  const type     = (insight && insight.type && TYPE_CONFIG[insight.type]) ? TYPE_CONFIG[insight.type] : TYPE_CONFIG.opportunity;
  const priority = (insight && insight.priority && PRIORITY_CONFIG[insight.priority]) ? PRIORITY_CONFIG[insight.priority] : PRIORITY_CONFIG.low;
  
  if (!insight || !type || !priority) return null;

  const TypeIcon = type.icon || Rocket;
  const TrendIcon = insight.trend === "up" ? TrendingUp : insight.trend === "down" ? TrendingDown : Minus;
  const trendColor = insight.trend === "up" ? "#22d3ee" : insight.trend === "down" ? "#f43f5e" : "#94a3b8";

  return (
    <div
      onClick={onClick}
      className={`group relative rounded-2xl border p-4 cursor-pointer transition-all duration-300 hover:-translate-y-0.5 ${
        isHighlighted
          ? "border-opacity-80 shadow-lg"
          : "border-[#334155]/50 bg-[#0f172a]/50 hover:bg-[#0f172a]/80"
      }`}
      style={{
        borderColor: isHighlighted ? type.accent + "60" : undefined,
        background: isHighlighted ? `linear-gradient(135deg, ${type.accent}12, #0f172a90)` : undefined,
        boxShadow: isHighlighted ? `0 4px 24px ${type.glowColor}` : undefined,
      }}
    >
      {/* Glow blob */}
      <div
        className="absolute -top-3 -right-3 h-20 w-20 rounded-full opacity-20 blur-2xl pointer-events-none transition-opacity group-hover:opacity-40"
        style={{ background: type.accent }}
      />

      {/* Header row */}
      <div className="relative z-10 flex items-start gap-3 mb-3">
        {/* Icon */}
        <div
          className={`shrink-0 flex items-center justify-center h-10 w-10 rounded-xl border bg-gradient-to-br ${type.bgGradient}`}
          style={{ borderColor: type.accent + "40" }}
        >
          <TypeIcon className="h-5 w-5" style={{ color: type.accent }} />
        </div>

        {/* Title + priority */}
        <div className="flex-1 min-w-0">
          <h4
            className="text-sm font-bold text-[#f8fafc] truncate group-hover:transition-colors"
            style={{ color: isHighlighted ? type.accent : undefined }}
          >
            {insight.title}
          </h4>
          <div className="flex items-center gap-2 mt-1">
            <TrendIcon className="h-3 w-3 shrink-0" style={{ color: trendColor }} />
            <span className="text-xs font-semibold" style={{ color: trendColor }}>
              {insight.metric}
            </span>
            <span className="text-xs text-[#475569]">·</span>
            <span className="text-xs font-bold text-[#f8fafc]">{insight.value}</span>
          </div>
        </div>

        {/* Priority badge */}
        <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider border ${priority.bg} ${priority.border}`} style={{ color: priority.color }}>
          {priority.label}
        </span>
      </div>

      {/* What + Why */}
      <p className="relative z-10 text-[11px] leading-relaxed text-[#8b9ab5] mb-3 line-clamp-2">
        {insight.reason}
      </p>

      {/* Action CTA */}
      <div
        className={`relative z-10 flex items-center gap-2 rounded-xl px-3 py-2.5 border transition-all group-hover:border-opacity-60`}
        style={{
          background: type.accent + "12",
          borderColor: type.accent + "30",
        }}
      >
        <Target className="h-3.5 w-3.5 shrink-0" style={{ color: type.accent }} />
        <p className="text-[11px] font-medium text-[#cbd5e1] flex-1 line-clamp-2 leading-relaxed">
          {insight.action}
        </p>
        <ChevronRight className="h-3.5 w-3.5 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" style={{ color: type.accent }} />
      </div>
    </div>
  );
}

// ─── Main Component ────────────────────────────────────────────────────────────
export default function AIInsights() {
  const [data, setData]           = useState<InsightsResponse | null>(null);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState<string | null>(null);
  const [filter, setFilter]       = useState<FilterType>("all");
  const [highlighted, setHighlighted] = useState<string | null>(null);
  const [showAll, setShowAll]     = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const fetchInsights = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setError(null);
    try {
      const res = await api.get<InsightsResponse>("/api/dashboard/insights", { timeout: 10000 });
      setData(res.data);
    } catch (err: any) {
      if (err.code === 'ECONNABORTED') {
        setError("Request timed out. The server might be processing a large dataset.");
      } else {
        setError("Could not load insights. Ensure the backend is running.");
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { fetchInsights(); }, [fetchInsights]);

  const filtered = data?.insights.filter(i => filter === "all" || i.type === filter) ?? [];
  const displayed = showAll ? filtered : filtered.slice(0, 3);

  const filters: { key: FilterType; label: string; icon: React.ElementType }[] = [
    { key: "all",         label: "All",         icon: Activity   },
    { key: "revenue",     label: "Revenue",     icon: BarChart2  },
    { key: "risk",        label: "Risk",        icon: ShieldAlert},
    { key: "opportunity", label: "Growth",      icon: Lightbulb  },
  ];

  return (
    <div className="relative overflow-hidden rounded-2xl border border-[#334155]/50 bg-gradient-to-br from-[#060e1e] via-[#0f172a] to-[#1a2540]/80 p-5 backdrop-blur-xl shadow-xl h-full flex flex-col">
      {/* Background glow */}
      <div className="absolute -left-12 -bottom-12 h-40 w-40 rounded-full bg-[#FF9900]/8 blur-3xl pointer-events-none" />
      <div className="absolute -top-8 -right-8 h-32 w-32 rounded-full bg-[#22d3ee]/6 blur-3xl pointer-events-none" />

      {/* ── Header ── */}
      <div className="relative z-10 flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="flex items-center justify-center h-8 w-8 rounded-lg bg-gradient-to-br from-[#FF9900]/20 to-[#FF9900]/5 border border-[#FF9900]/30">
            <Zap className="h-4 w-4 text-[#FF9900]" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#f8fafc] leading-tight">Decision Intelligence</h3>
            {data && (
              <p className="text-[10px] text-[#475569]">
                {data.dataSource === "live"
                  ? `${data.recordCount.toLocaleString()} records · Live`
                  : "Demo mode · Upload CSV for live insights"}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Live indicator */}
          {data?.dataSource === "live" && (
            <div className="flex items-center gap-1 rounded-full px-2 py-0.5 bg-emerald-500/10 border border-emerald-500/20">
              <div className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-[10px] font-semibold text-emerald-400 uppercase tracking-wider">Live</span>
            </div>
          )}
          {/* Refresh button */}
          <button
            onClick={() => fetchInsights(true)}
            disabled={refreshing}
            className="h-7 w-7 flex items-center justify-center rounded-lg bg-[#334155]/40 border border-[#334155]/60 text-[#94a3b8] hover:text-[#FF9900] hover:border-[#FF9900]/40 transition-all"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      {/* ── Filter Tabs ── */}
      <div className="relative z-10 flex gap-1.5 mb-4 p-1 rounded-xl bg-[#0a1628]/70 border border-[#334155]/40">
        {filters.map(({ key, label, icon: Icon }) => {
          const count = data?.insights.filter(i => key === "all" || i.type === key).length ?? 0;
          const isActive = filter === key;
          return (
            <button
              key={key}
              onClick={() => setFilter(key)}
              className={`flex-1 flex items-center justify-center gap-1 rounded-lg px-2 py-1.5 text-[10px] font-semibold uppercase tracking-wider transition-all ${
                isActive
                  ? "bg-[#FF9900] text-[#060e1e] shadow-[0_2px_8px_rgba(255,153,0,0.35)]"
                  : "text-[#64748b] hover:text-[#94a3b8] hover:bg-[#1e293b]/50"
              }`}
            >
              <Icon className="h-3 w-3" />
              <span className="hidden sm:inline">{label}</span>
              {!isActive && count > 0 && (
                <span className="text-[9px] opacity-60">({count})</span>
              )}
            </button>
          );
        })}
      </div>

      {/* ── Content ── */}
      <div className="relative z-10 flex-1 flex flex-col gap-3 overflow-y-auto min-h-0 pr-0.5 scrollbar-thin">
        {loading ? (
          <>
            <InsightSkeleton />
            <InsightSkeleton />
            <InsightSkeleton />
          </>
        ) : error ? (
          <div className="flex-1 flex flex-col items-center justify-center min-h-[300px] gap-4 text-center animate-in fade-in zoom-in duration-500">
            <div className="h-14 w-14 rounded-2xl bg-[#f43f5e]/10 border border-[#f43f5e]/20 flex items-center justify-center shadow-[0_0_20px_rgba(244,63,94,0.1)]">
              <AlertTriangle className="h-7 w-7 text-[#f43f5e]" />
            </div>
            <div className="space-y-1">
              <p className="text-base text-[#f8fafc] font-bold">Connection Refused</p>
              <p className="text-xs text-[#64748b] max-w-[240px] leading-relaxed">{error}</p>
            </div>
            <button
              onClick={() => fetchInsights()}
              className="mt-2 rounded-xl px-6 py-2 text-xs font-bold bg-[#334155]/40 text-[#cbd5e1] border border-[#334155]/60 hover:border-[#FF9900]/40 hover:text-white hover:bg-[#FF9900]/10 transition-all active:scale-95"
            >
              Retry Connection
            </button>
          </div>
        ) : displayed.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center min-h-[300px] gap-4 text-center animate-in fade-in zoom-in duration-500">
            <div className="h-14 w-14 rounded-2xl bg-[#334155]/20 border border-[#334155]/30 flex items-center justify-center">
              <Lightbulb className="h-7 w-7 text-[#475569]" />
            </div>
            <div className="space-y-1">
              <p className="text-base text-[#f8fafc] font-bold">No Insights Found</p>
              <p className="text-xs text-[#64748b] max-w-[240px] leading-relaxed">
                There are currently no strategic insights for the <b>{filter}</b> category.
              </p>
            </div>
          </div>
        ) : (
          displayed.map(insight => (
            <DecisionCard
              key={insight.id}
              insight={insight}
              isHighlighted={highlighted === insight.id}
              onClick={() => setHighlighted(highlighted === insight.id ? null : insight.id)}
            />
          ))
        )}
      </div>

      {/* ── Footer CTA ── */}
      {!loading && !error && (
        <div className="relative z-10 mt-4 flex gap-2">
          {filtered.length > 3 && (
            <button
              onClick={() => setShowAll(v => !v)}
              className="flex-1 flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-semibold text-[#94a3b8] border border-[#334155]/60 bg-[#334155]/20 hover:bg-[#334155]/50 hover:text-white hover:border-[#FF9900]/30 transition-all"
            >
              {showAll ? "Show Less" : `View All ${filtered.length} Insights`}
              <ArrowRight className={`h-3.5 w-3.5 transition-transform ${showAll ? "rotate-90" : ""}`} />
            </button>
          )}
          <button
            className="flex-1 flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-semibold text-[#94a3b8] border border-[#334155]/60 bg-[#334155]/20 hover:bg-[#334155]/50 hover:text-white hover:border-[#FF9900]/30 transition-all"
          >
            <Zap className="h-3.5 w-3.5 text-[#FF9900]" />
            Strategic Report
          </button>
        </div>
      )}
    </div>
  );
}

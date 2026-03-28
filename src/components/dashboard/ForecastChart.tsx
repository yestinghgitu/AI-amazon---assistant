"use client";

import { useEffect, useState, useCallback } from "react";
import {
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend,
  Area,
  ComposedChart,
  ReferenceLine
} from "recharts";
import { BrainCircuit, Eye, EyeOff, Download, TrendingUp, TrendingDown, BarChart2, CalendarClock, Activity } from "lucide-react";
import api from "@/lib/api";

interface ForecastResponse {
  historical: { month: string; revenue: number }[];
  predicted:  { month: string; revenue: number }[];
  summary: {
    totalHistorical: number;
    totalPredicted:  number;
    growthRate:      number;
    avgMonthly:      number;
    peakMonth:       string;
    volatility:      number;
  };
  insights: string[];
}

function fmt(n: number) {
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000)     return `$${(n / 1_000).toFixed(1)}k`;
  return `$${n}`;
}

export default function ForecastChart() {
  const [data, setData]                 = useState<ForecastResponse | null>(null);
  const [isMounted, setIsMounted]       = useState(false);
  const [showPredictions, setShowPred]  = useState(true);
  const [months, setMonths]             = useState(6);

  const load = useCallback((m: number) => {
    api.get(`/api/dashboard/forecast?months=${m}`)
      .then(r => setData(r.data))
      .catch(e => console.error("Forecast error:", e));
  }, []);

  useEffect(() => {
    setIsMounted(true);
    load(months);
  }, []);

  const handleMonths = (m: number) => { setMonths(m); load(m); };

  if (!isMounted || !data) {
    return (
      <div className="w-full rounded-2xl border border-[#334155]/50 bg-[#0b1120] p-8 flex flex-col items-center justify-center text-[#94a3b8] shadow-lg min-h-[500px]">
        <BrainCircuit className="h-10 w-10 text-[#FF9900] animate-pulse mb-4 opacity-60" />
        <span className="animate-pulse text-sm">Initializing AI Prediction Engine...</span>
      </div>
    );
  }

  const { historical, predicted, summary, insights } = data;

  /* Build combined timeline for chart */
  const chartData: any[] = [];
  historical.forEach((h, i) => {
    const isLast = i === historical.length - 1;
    chartData.push({
      name: h.month,
      actual: h.revenue,
      prediction: isLast ? h.revenue : null,
      lower: null,
      upper: null,
    });
  });
  predicted.forEach((p, i) => {
    const jitter = p.revenue * (0.05 + i * 0.015);
    chartData.push({
      name: p.month,
      actual: null,
      prediction: p.revenue,
      lower: Math.round(p.revenue - jitter),
      upper: Math.round(p.revenue + jitter),
    });
  });

  const separatorMonth = historical.at(-1)?.month;
  const isPositiveGrowth = summary.growthRate >= 0;

  return (
    <div className="w-full rounded-2xl border border-[#334155]/50 bg-gradient-to-b from-[#0b1120] to-[#0f172a] p-6 backdrop-blur-xl shadow-[0_8px_40px_rgba(0,0,0,0.5)] relative overflow-hidden">
      {/* ambient glow */}
      <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-[#FF9900]/6 blur-[100px]" />
      <div className="pointer-events-none absolute -left-20 bottom-0 h-48 w-48 rounded-full bg-[#3b82f6]/5 blur-[80px]" />

      {/* ── HEADER ── */}
      <div className="relative z-10 mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h3 className="text-xl font-bold text-[#f8fafc] flex items-center gap-2">
            <BrainCircuit className="h-5 w-5 text-[#FF9900]" />
            AI Revenue Forecasting
          </h3>
          <p className="text-sm text-[#64748b] mt-1">Historical performance vs. ML-driven projections</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FF9900]/10 border border-[#FF9900]/20 px-2.5 py-1 text-xs font-semibold text-[#FF9900]">
              <span className="relative flex h-2 w-2"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#FF9900] opacity-75"></span><span className="relative inline-flex h-2 w-2 rounded-full bg-[#FF9900]"></span></span>
              Confidence: 92%
            </span>
            <span className="inline-flex items-center rounded-full bg-[#3b82f6]/10 border border-[#3b82f6]/20 px-2.5 py-1 text-xs font-semibold text-[#3b82f6]">
              Linear Regression Model
            </span>
          </div>
        </div>

        {/* Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Forecast horizon */}
          <div className="flex rounded-lg overflow-hidden border border-[#334155] text-xs font-medium">
            {[3, 6, 12].map(m => (
              <button
                key={m}
                onClick={() => handleMonths(m)}
                className={`px-3 py-1.5 transition-colors ${months === m ? 'bg-[#FF9900] text-[#0b1120]' : 'bg-[#1e293b]/60 text-[#94a3b8] hover:bg-[#1e293b]'}`}
              >
                {m}mo
              </button>
            ))}
          </div>

          <button
            onClick={() => setShowPred(p => !p)}
            className="flex items-center gap-1.5 rounded-lg bg-[#1e293b]/60 border border-[#334155] px-3 py-1.5 text-xs font-medium text-[#94a3b8] hover:text-white hover:bg-[#1e293b] transition-colors"
          >
            {showPredictions ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            {showPredictions ? 'Hide' : 'Show'} Predictions
          </button>

          <button className="flex items-center gap-1.5 rounded-lg bg-[#FF9900]/10 border border-[#FF9900]/20 px-3 py-1.5 text-xs font-medium text-[#FF9900] hover:bg-[#FF9900]/20 transition-colors">
            <Download className="h-3.5 w-3.5" />
            AI Report
          </button>
        </div>
      </div>

      {/* ── SUMMARY KPI ROW ── */}
      <div className="relative z-10 grid grid-cols-3 gap-4 mb-6">
        {/* Total Historical Revenue */}
        <div className="rounded-xl border border-[#334155]/60 bg-[#1e293b]/30 p-4">
          <p className="text-xs text-[#64748b] font-medium uppercase tracking-wider mb-1">Total Historical</p>
          <p className="text-2xl font-black bg-gradient-to-r from-[#60a5fa] to-[#a78bfa] bg-clip-text text-transparent">
            {fmt(summary.totalHistorical)}
          </p>
          <p className="text-xs text-[#64748b] mt-1">Actual Revenue</p>
        </div>

        {/* Predicted Revenue */}
        <div className="rounded-xl border border-[#334155]/60 bg-[#1e293b]/30 p-4">
          <p className="text-xs text-[#64748b] font-medium uppercase tracking-wider mb-1">Predicted {months}mo</p>
          <p className="text-2xl font-black bg-gradient-to-r from-[#FF9900] to-[#ffb84d] bg-clip-text text-transparent">
            {fmt(summary.totalPredicted)}
          </p>
          <p className="text-xs text-[#64748b] mt-1">AI Projection</p>
        </div>

        {/* Growth */}
        <div className="rounded-xl border border-[#334155]/60 bg-[#1e293b]/30 p-4">
          <p className="text-xs text-[#64748b] font-medium uppercase tracking-wider mb-1">Expected Growth</p>
          <p className={`text-2xl font-black flex items-center gap-1 ${isPositiveGrowth ? 'text-emerald-400' : 'text-rose-400'}`}>
            {isPositiveGrowth ? <TrendingUp className="h-5 w-5" /> : <TrendingDown className="h-5 w-5" />}
            {isPositiveGrowth ? '+' : ''}{summary.growthRate}%
          </p>
          <p className="text-xs text-[#64748b] mt-1">vs Historical Baseline</p>
        </div>
      </div>

      {/* ── CHART ── */}
      <div className="relative z-10 h-[280px] w-full mb-6" style={{ width: "100%", height: 280 }}>
        <ResponsiveContainer width="100%" height={280}>
          <ComposedChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="bandGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor="#FF9900" stopOpacity={0.25} />
                <stop offset="95%" stopColor="#FF9900" stopOpacity={0.02} />
              </linearGradient>
              <filter id="glow">
                <feGaussianBlur stdDeviation="3" result="coloredBlur" />
                <feMerge><feMergeNode in="coloredBlur" /><feMergeNode in="SourceGraphic" /></feMerge>
              </filter>
            </defs>

            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1e293b" opacity={0.8} />
            <XAxis dataKey="name" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} dy={10} />
            <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} tickFormatter={v => `$${v/1000}k`} dx={-10} />

            <Tooltip
              contentStyle={{ backgroundColor:"#0b1120", border:"1px solid #334155", borderRadius:"0.75rem", color:"#f8fafc", boxShadow:"0 8px 30px rgba(0,0,0,0.6)" }}
              cursor={{ stroke: '#475569', strokeWidth: 1, strokeDasharray: '4 4' }}
              formatter={(value: any, name: any) => {
                if (name === "lower" || name === "upper") return [null, null];
                return [`$${Number(value).toLocaleString()}`, name === "actual" ? "Actual Revenue" : "AI Prediction"];
              }}
            />

            <Legend
              verticalAlign="top" height={32}
              wrapperStyle={{ fontSize: '11px', color: '#94a3b8' }}
            />

            {/* Prediction starts vertical line */}
            {separatorMonth && showPredictions && (
              <ReferenceLine x={separatorMonth} stroke="#475569" strokeDasharray="4 3" label={{ value: '← Prediction starts', fill: '#64748b', fontSize: 11, dy: -8 }} />
            )}

            {/* Confidence band */}
            {showPredictions && (
              <>
                <Area type="monotone" dataKey="upper" stroke="none" fill="url(#bandGrad)" fillOpacity={1} connectNulls />
                <Area type="monotone" dataKey="lower" stroke="none" fill="#0b1120" fillOpacity={1} connectNulls />
              </>
            )}

            {/* Actual line */}
            <Line name="actual" type="monotone" dataKey="actual" stroke="#60a5fa" strokeWidth={3}
              dot={{ r: 4, fill: "#60a5fa", strokeWidth: 0 }}
              activeDot={{ r: 6, fill: "#fff", stroke: "#60a5fa", strokeWidth: 2 }}
              connectNulls animationDuration={1500} />

            {/* Prediction line */}
            {showPredictions && (
              <Line name="prediction" type="monotone" dataKey="prediction" stroke="#FF9900" strokeWidth={3} strokeDasharray="5 5"
                dot={{ r: 4, fill: "#FF9900", strokeWidth: 0 }}
                activeDot={{ r: 7, fill: "#FF9900", stroke: "#fff", strokeWidth: 2 }}
                connectNulls animationDuration={2000} />
            )}
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      {/* ── MINI KPI CARDS ── */}
      <div className="relative z-10 grid grid-cols-3 gap-3 mb-6">
        <div className="rounded-xl border border-[#334155]/50 bg-[#1e293b]/20 p-3 flex items-center gap-3">
          <div className="rounded-lg bg-[#3b82f6]/10 border border-[#3b82f6]/20 p-2">
            <BarChart2 className="h-4 w-4 text-[#3b82f6]" />
          </div>
          <div>
            <p className="text-[10px] text-[#64748b] uppercase tracking-wider">Avg Monthly</p>
            <p className="text-sm font-bold text-[#f8fafc]">{fmt(summary.avgMonthly)}</p>
          </div>
        </div>
        <div className="rounded-xl border border-[#334155]/50 bg-[#1e293b]/20 p-3 flex items-center gap-3">
          <div className="rounded-lg bg-[#FF9900]/10 border border-[#FF9900]/20 p-2">
            <CalendarClock className="h-4 w-4 text-[#FF9900]" />
          </div>
          <div>
            <p className="text-[10px] text-[#64748b] uppercase tracking-wider">Peak Month</p>
            <p className="text-sm font-bold text-[#f8fafc]">{summary.peakMonth}</p>
          </div>
        </div>
        <div className="rounded-xl border border-[#334155]/50 bg-[#1e293b]/20 p-3 flex items-center gap-3">
          <div className="rounded-lg bg-[#a78bfa]/10 border border-[#a78bfa]/20 p-2">
            <Activity className="h-4 w-4 text-[#a78bfa]" />
          </div>
          <div>
            <p className="text-[10px] text-[#64748b] uppercase tracking-wider">Volatility</p>
            <p className="text-sm font-bold text-[#f8fafc]">{summary.volatility}%</p>
          </div>
        </div>
      </div>

      {/* ── AI INSIGHTS PANEL ── */}
      <div className="relative z-10 rounded-xl border border-[#334155]/50 bg-[#1e293b]/20 p-4">
        <h4 className="text-xs font-bold text-[#FF9900] uppercase tracking-wider mb-3 flex items-center gap-2">
          <BrainCircuit className="h-3.5 w-3.5" /> AI Interpretation
        </h4>
        <div className="space-y-2">
          {insights.map((insight, i) => (
            <div key={i} className="flex items-start gap-2.5">
              <span className="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-[#FF9900]" />
              <p className="text-xs text-[#94a3b8] leading-relaxed">{insight}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

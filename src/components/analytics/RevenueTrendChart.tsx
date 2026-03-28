"use client";

import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, 
  Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import { TrendingUp, DollarSign, BarChart2 } from 'lucide-react';

export default function RevenueTrendChart({ data }: { data: any[] | null | undefined }) {
  const [isMounted, setIsMounted] = (require('react')).useState(false);
  (require('react')).useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) return <div className="h-[400px] w-full bg-slate-900/20 animate-pulse rounded-2xl" />;

  const hasData = data && data.length > 0;

  // ── Empty / missing data guard ─────────────────────────────────────────────
  if (!hasData) {
    return (
      <div className="rounded-2xl border border-border bg-card/50 p-6 backdrop-blur-xl shadow-xl min-h-[400px] flex flex-col">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 rounded-xl bg-primary/10 border border-primary/20">
            <TrendingUp className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-foreground">Revenue Growth Trend</h3>
            <p className="text-xs text-muted-foreground">Monthly performance aggregation</p>
          </div>
        </div>
        <div className="flex-1 flex flex-col items-center justify-center gap-4 text-center">
          <div className="p-4 rounded-full bg-amber-500/10 border border-amber-500/20">
            <BarChart2 className="h-10 w-10 text-amber-500 animate-pulse" />
          </div>
          <div className="space-y-2">
            <p className="text-base font-bold text-foreground">Revenue Data Not Detected</p>
            <p className="text-sm text-muted-foreground max-w-[280px] mx-auto">
              We couldn't find valid date or revenue columns in the uploaded file.
            </p>
          </div>
          <p className="text-xs font-medium text-primary px-3 py-1 bg-primary/10 rounded-full border border-primary/20">
            Try uploading a CSV with "Order Date" and "Sales" columns
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-border bg-card/50 p-6 backdrop-blur-xl shadow-xl hover:shadow-primary/5 transition-all group min-h-[400px] flex flex-col">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-primary/10 border border-primary/20">
            <TrendingUp className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-foreground">Revenue Growth Trend</h3>
            <p className="text-xs text-muted-foreground">Historical Performance</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
          <DollarSign className="h-3.5 w-3.5 text-emerald-500" />
          <span className="text-xs font-bold text-emerald-500">Live Trend</span>
        </div>
      </div>

      <div className="h-[300px] w-full mt-4">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
            <XAxis 
              dataKey="name" 
              axisLine={false} 
              tickLine={false} 
              tick={{ fill: '#64748b', fontSize: 12, fontWeight: 500 }}
              dy={10}
            />
            <YAxis 
              axisLine={false} 
              tickLine={false} 
              tick={{ fill: '#64748b', fontSize: 12, fontWeight: 500 }}
              tickFormatter={(v) => `$${v >= 1000 ? (v / 1000).toFixed(0) + 'K' : v}`}
            />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: 'rgba(15, 23, 42, 0.95)', 
                borderRadius: '12px', 
                border: '1px solid rgba(255,153,0,0.2)',
                boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)'
              }}
              itemStyle={{ color: '#FF9900', fontSize: '12px', fontWeight: 'bold' }}
              labelStyle={{ color: '#f8fafc', marginBottom: '4px', fontWeight: 'bold' }}
              formatter={(value: any) => [`$${value.toLocaleString()}`, "Revenue"]}
            />
            <Line 
              type="monotone" 
              dataKey="revenue" 
              stroke="#FF9900" 
              strokeWidth={4}
              dot={{ r: 6, fill: '#FF9900', strokeWidth: 2, stroke: '#232F3E' }}
              activeDot={{ r: 8, fill: '#FF9900', strokeWidth: 0 }}
              animationDuration={1500}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

"use client";

import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, 
  Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import { Zap, TrendingUp, Sparkles } from 'lucide-react';

export default function ForecastChart({ data }: { data: any[] | null | undefined }) {
  const [isMounted, setIsMounted] = (require('react')).useState(false);
  (require('react')).useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) return <div className="h-[400px] w-full bg-slate-900/20 animate-pulse rounded-2xl" />;

  const hasData = data && data.length > 0;

  if (!hasData) {
    return (
      <div className="rounded-2xl border border-border bg-card/50 p-6 backdrop-blur-xl shadow-xl min-h-[400px] flex flex-col items-center justify-center text-center">
        <div className="p-4 rounded-full bg-blue-500/10 border border-blue-500/20 mb-4">
          <Sparkles className="h-10 w-10 text-blue-500" />
        </div>
        <p className="text-base font-bold text-foreground">Forecast Pending</p>
        <p className="text-sm text-muted-foreground mt-1">Upload at least 2 months of historical data to enable AI growth projections.</p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-border bg-card/50 p-6 backdrop-blur-xl shadow-xl hover:shadow-primary/5 transition-all min-h-[400px] flex flex-col">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-orange-500/10 border border-orange-500/20">
            <Zap className="h-5 w-5 text-amber-500" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-foreground">AI Revenue Forecast</h3>
            <p className="text-xs text-muted-foreground">Projected Growth Trend</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary/10 border border-primary/20">
          <Sparkles className="h-3.5 w-3.5 text-primary" />
          <span className="text-xs font-bold text-primary italic">Live AI Model</span>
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
              tick={{ fill: '#64748b', fontSize: 11, fontWeight: 500 }}
              dy={10}
            />
            <YAxis 
              axisLine={false} 
              tickLine={false} 
              tick={{ fill: '#64748b', fontSize: 11, fontWeight: 500 }}
              tickFormatter={(v) => `$${v >= 1000 ? (v / 1000).toFixed(0) + 'K' : v}`}
            />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: 'rgba(15, 23, 42, 0.95)', 
                borderRadius: '12px', 
                border: '1px solid rgba(0, 168, 225, 0.2)',
                boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)'
              }}
              itemStyle={{ color: '#00A8E1', fontSize: '12px', fontWeight: 'bold' }}
              labelStyle={{ color: '#f8fafc', marginBottom: '4px', fontWeight: 'bold' }}
              formatter={(value: any) => [`$${value.toLocaleString()}`, "Predicted Revenue"]}
            />
            <Line 
              type="monotone" 
              dataKey="revenue" 
              stroke="#00A8E1" 
              strokeWidth={3}
              strokeDasharray="5 5"
              dot={{ r: 4, fill: '#00A8E1', strokeWidth: 2, stroke: '#232F3E' }}
              activeDot={{ r: 6, fill: '#00A8E1', strokeWidth: 0 }}
              animationDuration={1500}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

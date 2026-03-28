"use client";

import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, 
  Tooltip, ResponsiveContainer, Cell
} from 'recharts';
import { BarChart3, TrendingUp } from 'lucide-react';

export default function MonthlyPerformanceChart({ data }: { data: any[] | null | undefined }) {
  const [isMounted, setIsMounted] = (require('react')).useState(false);
  (require('react')).useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) return <div className="h-[400px] w-full bg-slate-900/20 animate-pulse rounded-2xl" />;

  const hasData = data && data.length > 0;

  if (!hasData) {
    return (
      <div className="rounded-2xl border border-border bg-card/50 p-6 backdrop-blur-xl shadow-xl min-h-[400px] flex flex-col items-center justify-center text-center">
        <div className="p-4 rounded-full bg-slate-500/10 border border-slate-500/20 mb-4">
          <BarChart3 className="h-10 w-10 text-slate-500" />
        </div>
        <p className="text-base font-bold text-foreground">Monthly Performance Unavailable</p>
        <p className="text-sm text-muted-foreground mt-1">Check your CSV column names (e.g., 'Amount', 'Date')</p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-border bg-card/50 p-6 backdrop-blur-xl shadow-xl hover:shadow-primary/5 transition-all min-h-[400px] flex flex-col">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-border">
          <BarChart3 className="h-5 w-5 text-foreground" />
        </div>
        <div>
          <h3 className="text-lg font-bold text-foreground">Monthly Performance</h3>
          <p className="text-xs text-muted-foreground">Revenue Aggregation by Month</p>
        </div>
      </div>

      <div className="h-[300px] w-full mt-4">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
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
                border: '1px solid rgba(255,255,255,0.1)',
                boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)'
              }}
              cursor={{ fill: 'rgba(255,153,0,0.05)' }}
              itemStyle={{ color: '#FF9900', fontSize: '12px', fontWeight: 'bold' }}
              labelStyle={{ color: '#f8fafc', marginBottom: '4px', fontWeight: 'bold' }}
              formatter={(value: any) => [`$${value.toLocaleString()}`, "Revenue"]}
            />
            <Bar 
              dataKey="revenue" 
              radius={[6, 6, 0, 0]}
              barSize={32}
              animationDuration={1500}
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={index === data.length - 1 ? '#FF9900' : '#232F3E'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

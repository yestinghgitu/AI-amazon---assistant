"use client";

import { 
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend 
} from 'recharts';
import { PieChart as PieIcon, BarChart2 } from 'lucide-react';

export default function CategoryDistribution({ data }: { data: any[] | null | undefined }) {
  // ── Empty / missing data guard ─────────────────────────────────────────────
  if (!data || data.length === 0) {
    return (
      <div className="rounded-2xl border border-border bg-card/50 p-6 backdrop-blur-xl shadow-xl h-[400px] flex flex-col">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 rounded-xl bg-[#22d3ee]/10 border border-[#22d3ee]/20">
            <PieIcon className="h-5 w-5 text-[#22d3ee]" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-foreground">Market Distribution</h3>
            <p className="text-xs text-muted-foreground">Category-wise revenue share</p>
          </div>
        </div>
        <div className="flex-1 flex flex-col items-center justify-center gap-3 opacity-60">
          <BarChart2 className="h-10 w-10 text-muted-foreground" />
          <p className="text-sm font-medium text-muted-foreground">No category data yet</p>
          <p className="text-xs text-muted-foreground text-center max-w-[180px]">Upload a CSV to see category distribution.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-border bg-card/50 p-6 backdrop-blur-xl shadow-xl hover:shadow-primary/5 transition-all group h-[400px] flex flex-col">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 rounded-xl bg-[#22d3ee]/10 border border-[#22d3ee]/20">
          <PieIcon className="h-5 w-5 text-[#22d3ee]" />
        </div>
        <div>
          <h3 className="text-lg font-bold text-foreground">Market Distribution</h3>
          <p className="text-xs text-muted-foreground">Category-wise revenue share</p>
        </div>
      </div>

      <div className="h-[300px] w-full relative mt-4">
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="text-center">
            <p className="text-[10px] uppercase tracking-tighter text-muted-foreground font-bold">Total</p>
            <p className="text-xl font-black text-foreground">100%</p>
          </div>
        </div>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              innerRadius={70}
              outerRadius={95}
              paddingAngle={5}
              dataKey="value"
              animationDuration={1500}
              stroke="none"
            >
              {data?.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color || '#primary'} />
              ))}
            </Pie>
            <Tooltip 
              contentStyle={{ 
                backgroundColor: 'rgba(15, 23, 42, 0.95)', 
                borderRadius: '12px', 
                border: '1px solid rgba(255,255,255,0.1)',
                color: '#fff'
              }}
              itemStyle={{ fontSize: '12px', fontWeight: 'bold' }}
              formatter={(value: any) => `${value || 0}%`}
            />
            <Legend 
              verticalAlign="bottom" 
              height={36} 
              iconType="circle"
              wrapperStyle={{ fontSize: '11px', fontWeight: 600, paddingTop: '20px' }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

"use client";

import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, 
  Tooltip, ResponsiveContainer, Cell 
} from 'recharts';
import { Map, Globe } from 'lucide-react';

export default function RegionalAnalysis({ data }: { data: any[] }) {
  return (
    <div className="rounded-2xl border border-border bg-card/50 p-6 backdrop-blur-xl shadow-xl hover:shadow-primary/5 transition-all group h-[400px] flex flex-col">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 rounded-xl bg-indigo-500/10 border border-indigo-500/20">
          <Globe className="h-5 w-5 text-indigo-500" />
        </div>
        <div>
          <h3 className="text-lg font-bold text-foreground">Regional Performance</h3>
          <p className="text-xs text-muted-foreground">Global sales geography distribution</p>
        </div>
      </div>

      <div className="h-[300px] w-full mt-4">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" horizontal={true} vertical={false} />
            <XAxis 
              type="number" 
              hide 
            />
            <YAxis 
              dataKey="region" 
              type="category" 
              axisLine={false} 
              tickLine={false} 
              tick={{ fill: '#94a3b8', fontSize: 11, fontWeight: 'medium' }}
              width={100}
            />
            <Tooltip 
              cursor={{ fill: 'rgba(255,255,255,0.02)' }}
              contentStyle={{ 
                backgroundColor: 'rgba(15, 23, 42, 0.95)', 
                borderRadius: '12px', 
                border: '1px solid rgba(255,255,255,0.1)',
                color: '#fff'
              }}
              formatter={(value: any) => [`$${value.toLocaleString()}`, 'Revenue']}
            />
            <Bar 
              dataKey="revenue" 
              radius={[0, 4, 4, 0]} 
              barSize={20}
              animationDuration={1500}
            >
              {data?.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={['#6366f1', '#818cf8', '#a5b4fc', '#c7d2fe'][index % 4]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

"use client";

import { useState, useEffect } from "react";
import { 
  Area, 
  AreaChart, 
  ResponsiveContainer, 
  Tooltip, 
  XAxis, 
  YAxis,
  CartesianGrid
} from "recharts";
import api from '@/lib/api';

export default function RevenueChart() {
  const [data, setData] = useState<any[]>([]);
  const [isMounted, setIsMounted] = useState(false);
  
  useEffect(() => {
    setIsMounted(true);
    api.get('/api/dashboard/trends')
      .then(res => setData(res.data))
      .catch(err => console.error("Error fetching trends:", err));
  }, []);

  if (!isMounted) {
    return <div className="h-[400px] w-full rounded-2xl border border-border bg-card/40 p-6 backdrop-blur-sm shadow-sm flex items-center justify-center text-muted-foreground transition-all">Loading chart...</div>;
  }

  return (
    <div className="min-h-[400px] w-full rounded-2xl border border-[#334155]/50 bg-gradient-to-br from-[#0f172a] to-[#1e293b]/80 p-6 backdrop-blur-xl shadow-lg transition-all hover:shadow-[0_8px_30px_rgba(255,153,0,0.08)]">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-[#f8fafc]">Revenue Trends</h3>
          <p className="text-sm text-[#94a3b8]">Monthly revenue performance analyzed by AI</p>
        </div>
        <div className="flex space-x-2">
          <button className="rounded-md bg-[#334155]/50 px-3 py-1.5 text-xs font-medium text-[#f8fafc] hover:bg-[#334155]">Filters</button>
          <button className="rounded-md bg-[#FF9900]/10 px-3 py-1.5 text-xs font-medium text-[#FF9900] border border-[#FF9900]/20 hover:bg-[#FF9900]/20 transition-colors">Download Report</button>
        </div>
      </div>
      <div className="h-[300px] w-full mt-4" style={{ width: "100%", height: 300 }}>
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="colorRevenueAmz" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#FF9900" stopOpacity={0.4}/>
                <stop offset="95%" stopColor="#FF9900" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" opacity={0.5} />
            <XAxis 
              dataKey="name" 
              stroke="#94a3b8" 
              fontSize={12} 
              tickLine={false} 
              axisLine={false}
              dy={10}
            />
            <YAxis 
              stroke="#94a3b8" 
              fontSize={12} 
              tickLine={false} 
              axisLine={false}
              tickFormatter={(value) => `$${value/1000}k`}
              dx={-10}
            />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: "#0f172a", 
                border: "1px solid #334155",
                borderRadius: "0.5rem",
                color: "#f8fafc",
                boxShadow: "0 4px 20px rgba(0,0,0,0.5)"
              }}
              itemStyle={{ color: "#FF9900", fontWeight: "bold" }}
              cursor={{ stroke: '#475569', strokeWidth: 1, strokeDasharray: '4 4' }}
            />
            <Area 
              type="monotone" 
              dataKey="revenue" 
              stroke="#FF9900" 
              strokeWidth={4}
              fillOpacity={1} 
              fill="url(#colorRevenueAmz)" 
              animationDuration={1500}
              activeDot={{ r: 6, fill: "#FF9900", stroke: "#fff", strokeWidth: 2 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

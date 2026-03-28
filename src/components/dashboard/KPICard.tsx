"use client";

import { TrendingUp, TrendingDown } from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface KPICardProps {
  title: string;
  value: string;
  change: string;
  isPositive: boolean;
  icon: React.ElementType;
}

export default function KPICard({ title, value, change, isPositive, icon: Icon }: KPICardProps) {
  return (
    <div className="group relative overflow-hidden rounded-2xl border border-[#334155]/50 bg-gradient-to-br from-[#0f172a] to-[#1e293b]/80 p-6 shadow-lg transition-all hover:-translate-y-1 hover:shadow-[0_8px_30px_rgba(255,153,0,0.12)] hover:border-[#FF9900]/30 backdrop-blur-xl">
      <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-[#FF9900]/5 blur-3xl transition-all group-hover:bg-[#FF9900]/10" />
      <div className="relative z-10 flex flex-col h-full justify-between">
        <div className="flex items-center justify-between mb-4">
          <div className="rounded-xl bg-gradient-to-br from-[#334155]/50 to-[#1e293b] p-3 shadow-inner border border-[#334155]">
            <Icon className="h-6 w-6 text-[#FF9900]" />
          </div>
          <div className={cn(
            "flex items-center rounded-full px-2.5 py-1 text-xs font-semibold shadow-sm backdrop-blur-md",
            isPositive ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" : "bg-rose-500/10 text-rose-400 border border-rose-500/20"
          )}>
            {isPositive ? <TrendingUp className="mr-1.5 h-3.5 w-3.5" /> : <TrendingDown className="mr-1.5 h-3.5 w-3.5" />}
            {change}
          </div>
        </div>
        <div>
          <p className="text-sm font-medium text-[#94a3b8]">{title}</p>
          <h3 className="text-3xl font-bold tracking-tight text-[#f8fafc] mt-2 group-hover:text-[#FF9900] transition-colors">{value}</h3>
        </div>
      </div>
    </div>
  );
}

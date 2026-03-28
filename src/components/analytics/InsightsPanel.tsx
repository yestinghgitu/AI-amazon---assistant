"use client";

import { Zap, Lightbulb, TrendingUp, Info, ChevronRight } from 'lucide-react';

export default function InsightsPanel({ insights }: { insights: string[] }) {
  return (
    <div className="rounded-2xl border border-border bg-card/50 p-6 backdrop-blur-xl shadow-xl hover:shadow-primary/5 transition-all group h-[400px] flex flex-col overflow-hidden relative">
      <div className="absolute top-0 right-0 p-8 opacity-5">
        <Zap className="h-32 w-32 text-primary" />
      </div>

      <div className="flex items-center gap-3 mb-8">
        <div className="p-2 rounded-xl bg-[#FF9900]/10 border border-[#FF9900]/20">
          <Zap className="h-5 w-5 text-[#FF9900]" />
        </div>
        <div>
          <h3 className="text-lg font-bold text-foreground">AI Intelligence Stream</h3>
          <p className="text-xs text-muted-foreground">Deep analysis of {insights?.length || 0} signals</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto space-y-4 pr-1 scrollbar-thin">
        {insights?.map((insight: any, idx) => {
          // Flexible rendering: handle both rich objects and simple strings
          const isObject = typeof insight === 'object' && insight !== null;
          const content = isObject ? insight.reason || insight.title : String(insight);
          const title = isObject ? insight.title : "Verified Signal";

          return (
            <div key={idx} className="group/item flex items-start gap-4 p-4 rounded-xl border border-border/40 bg-secondary/20 hover:bg-secondary/40 transition-all cursor-default">
              <div className="mt-1 h-2 w-2 shrink-0 rounded-full bg-primary shadow-[0_0_8px_rgba(255,153,0,0.5)] group-hover/item:scale-125 transition-transform" />
              <div className="flex-1">
                {isObject && <p className="text-[10px] font-black uppercase tracking-widest text-primary mb-1">{title}</p>}
                <p className="text-xs leading-relaxed text-[#cbd5e1] font-medium">
                  {content}
                </p>
                <div className="mt-2 flex items-center gap-1.5 opacity-40 group-hover/item:opacity-100 transition-opacity">
                  <TrendingUp className="h-3 w-3 text-emerald-500" />
                  <span className="text-[9px] uppercase font-black tracking-widest text-[#94a3b8]">Verified Trend</span>
                </div>
              </div>
              <ChevronRight className="h-4 w-4 text-muted-foreground opacity-0 group-hover/item:opacity-100 transition-all mt-1" />
            </div>
          );
        })}
      </div>

      <button className="mt-6 w-full py-3 rounded-xl bg-secondary/50 border border-border hover:bg-primary/10 hover:border-primary/30 transition-all text-xs font-bold text-muted-foreground hover:text-primary flex items-center justify-center gap-2">
        Generate Full Strategic Report
        <ChevronRight className="h-4 w-4" />
      </button>
    </div>
  );
}

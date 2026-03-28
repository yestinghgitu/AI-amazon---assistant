"use client";

import Header from "@/components/layout/Header";
import AIInsights from "@/components/dashboard/AIInsights";
import CsvUpload from "@/components/dashboard/CsvUpload";

export default function InsightsPage() {
  return (
    <main className="flex flex-col">
      <Header />

      <div className="flex-1 p-6 sm:p-8 pt-6 space-y-10 animate-in fade-in duration-700">
        {/* Page Title */}
        <div className="flex flex-col gap-1.5 px-1">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#f8fafc]">
            AI Insights
          </h1>
          <p className="text-[#94a3b8] text-base sm:text-lg max-w-2xl">
            Strategic decision intelligence powered by generative AI analysis of your business data.
          </p>
        </div>

        {/* Global Grid System: Upload (4) + Insights (8) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Data Ingestion */}
          <div className="lg:col-span-4 space-y-6 lg:sticky lg:top-8">
            <CsvUpload />
            
            <div className="hidden lg:block rounded-2xl border border-[#334155]/30 bg-[#0f172a]/40 p-5">
              <h4 className="text-xs font-bold text-[#94a3b8] uppercase tracking-widest mb-3">AI Engine Status</h4>
              <div className="space-y-3">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-[#64748b]">Model Presence</span>
                  <span className="text-emerald-400 font-bold">ACTIVE</span>
                </div>
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-[#64748b]">Neural Processing</span>
                  <span className="text-[#cbd5e1]">STABLE</span>
                </div>
                <div className="w-full h-1 bg-[#1e293b] rounded-full overflow-hidden mt-2">
                  <div className="h-full bg-blue-500 w-[78%] shadow-[0_0_8px_rgba(59,130,246,0.5)]" />
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: AI Analysis */}
          <div className="lg:col-span-8 flex flex-col min-h-[600px]">
            <AIInsights />
          </div>
        </div>
      </div>
    </main>
  );
}

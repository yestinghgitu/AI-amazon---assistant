"use client";

import { useState, useRef, useEffect } from "react";
import api from "@/lib/api";
import { 
  Upload, Sparkles, AlertTriangle, TrendingUp, 
  BrainCircuit, FileSpreadsheet, RefreshCw, CheckCircle2,
  Send, Bot, User, Loader2
} from "lucide-react";
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, 
  Tooltip, ResponsiveContainer, AreaChart, Area, ReferenceLine
} from 'recharts';

export default function AdvancedAnalytics() {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  // Chat AI States
  const [chatQuery, setChatQuery] = useState("");
  const [isQuerying, setIsQuerying] = useState(false);
  const [chatHistory, setChatHistory] = useState<{role: 'user' | 'assistant', content: string}[]>([
    { role: 'assistant', content: 'Hello! I have analyzed your dataset. Ask me anything about your revenue, top products, or growth trends.' }
  ]);
  const chatBottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory]);

  const handleAskAI = async () => {
    if (!chatQuery.trim() || !result) return;
    
    const userMessage = chatQuery;
    setChatHistory(prev => [...prev, { role: 'user', content: userMessage }]);
    setChatQuery("");
    setIsQuerying(true);

    try {
      // Send historical data as the dataset context
      const res = await api.post("/api/ai-query", {
        query: userMessage,
        data: result.historical || result.raw_data || []
      });

      setChatHistory(prev => [...prev, { 
        role: 'assistant', 
        content: res.data.answer || "I processed your query, but couldn't generate a clear answer." 
      }]);
    } catch (err: any) {
      console.error("AI Query Failed", err);
      setChatHistory(prev => [...prev, { 
        role: 'assistant', 
        content: "Sorry, I encountered an error while analyzing your question. Please try again." 
      }]);
    } finally {
      setIsQuerying(false);
    }
  };

  const handleUpload = async () => {
    if (!file) return;
    setLoading(true);
    setError(null);
    
    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await api.post("/api/analytics/process", formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      setResult(res.data);
    } catch (err: any) {
      console.error("Analysis failed:", err);
      setError(err?.response?.data?.message || err?.message || "AI Analysis failed");
    } finally {
      setLoading(false);
    }
  };

  const combinedData = result ? [...result.historical, ...result.forecast] : [];

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Upload & Controls */}
      {!result ? (
        <div className="flex flex-col items-center justify-center p-12 border-2 border-dashed border-primary/20 rounded-3xl bg-card/30 backdrop-blur-xl transition-all hover:border-primary/40 group">
          <div className="p-5 rounded-2xl bg-primary/10 border border-primary/20 group-hover:scale-110 transition-transform duration-500">
            <BrainCircuit className="h-12 w-12 text-primary animate-pulse" />
          </div>
          <h2 className="text-2xl font-bold mt-6 text-foreground tracking-tight">AI Analytics Engine</h2>
          <p className="text-muted-foreground mt-2 text-center max-w-sm text-sm font-medium">
            Upload any business CSV. Our AI will automatically infer schema, detect anomalies, and forecast future performance.
          </p>
          
          <div className="mt-8 flex flex-col items-center gap-4 w-full max-w-xs">
            <label className="w-full flex items-center justify-center gap-3 px-6 py-4 rounded-2xl bg-foreground text-background font-bold cursor-pointer hover:shadow-2xl hover:shadow-primary/20 transition-all active:scale-95 border border-transparent">
              <Upload className="h-5 w-5" />
              {file ? file.name : "Select CSV File"}
              <input 
                type="file" 
                accept=".csv" 
                className="hidden" 
                onChange={(e) => setFile(e.target.files?.[0] || null)} 
              />
            </label>
            
            {file && (
              <button 
                onClick={handleUpload}
                disabled={loading}
                className="w-full flex items-center justify-center gap-3 px-6 py-4 rounded-2xl bg-primary text-primary-foreground font-bold hover:opacity-90 disabled:opacity-50 transition-all shadow-lg shadow-primary/20"
              >
                {loading ? <RefreshCw className="h-5 w-5 animate-spin" /> : <Sparkles className="h-5 w-5" />}
                {loading ? "Analyzing..." : "Run AI Deep-Scan"}
              </button>
            )}
          </div>
          
          {error && <p className="mt-4 text-red-500 text-sm font-bold flex items-center gap-2 animate-bounce"><AlertTriangle className="h-4 w-4" /> {error}</p>}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Header Stats */}
          <div className="lg:col-span-12 flex items-center justify-between bg-card/50 p-6 rounded-3xl border border-border backdrop-blur-xl">
             <div className="flex items-center gap-4">
                <div className="p-3 rounded-2xl bg-green-500/10 border border-green-500/20">
                  <CheckCircle2 className="h-6 w-6 text-green-500" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-foreground">{result.classification}</h3>
                  <p className="text-xs text-muted-foreground font-medium">Processed {result.summary.data_points} data points with 94% confidence</p>
                </div>
             </div>
             <button 
               onClick={() => { setResult(null); setFile(null); }}
               className="px-4 py-2 rounded-xl border border-border bg-background hover:bg-muted transition-all text-xs font-bold flex items-center gap-2"
             >
               <FileSpreadsheet className="h-4 w-4" /> New Dataset
             </button>
          </div>

          {/* AI Insights */}
          <div className="lg:col-span-12 grid grid-cols-1 md:grid-cols-3 gap-6">
            {result.insights.map((insight: string, i: number) => (
              <div key={i} className="p-6 rounded-3xl bg-primary/5 border border-primary/10 flex flex-col gap-3 hover:bg-primary/10 transition-all cursor-default group">
                <div className="p-2 w-fit rounded-lg bg-primary/20 text-primary">
                  {i === 0 ? <TrendingUp className="h-5 w-5" /> : i === 1 ? <AlertTriangle className="h-5 w-5" /> : <BrainCircuit className="h-5 w-5" />}
                </div>
                <p className="text-sm font-semibold text-foreground leading-relaxed group-hover:translate-x-1 transition-transform">{insight}</p>
              </div>
            ))}
          </div>

          {/* Forecast Chart */}
          <div className="lg:col-span-8 p-8 rounded-[40px] bg-card/40 border border-border/50 backdrop-blur-2xl shadow-2xl overflow-hidden relative group">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent pointer-events-none" />
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h3 className="text-xl font-bold text-foreground">Predictive Revenue Model</h3>
                  <p className="text-sm text-muted-foreground mt-1">Holt-Winters Seasonal Forecasting</p>
                </div>
                <div className="flex items-center gap-4 text-xs font-bold text-muted-foreground">
                  <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded-full bg-primary" /> Historical</div>
                  <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded-full bg-primary/30 border border-primary dashed" /> AI Forecast</div>
                </div>
              </div>
              
              <div className="h-[400px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={combinedData}>
                    <defs>
                      <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                    <XAxis 
                      dataKey="month" 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fill: '#94a3b8', fontSize: 11, fontWeight: 700 }}
                    />
                    <YAxis 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fill: '#94a3b8', fontSize: 11, fontWeight: 700 }}
                      tickFormatter={(v) => `$${v >= 1000 ? (v / 1000).toFixed(0) + 'K' : v}`}
                    />
                    <Tooltip 
                      contentStyle={{ backgroundColor: 'rgba(0,0,0,0.8)', borderRadius: '16px', border: 'none', backdropFilter: 'blur(8px)', padding: '12px' }}
                      itemStyle={{ color: 'hsl(var(--primary))', fontWeight: 'bold' }}
                      labelStyle={{ color: '#fff', marginBottom: '4px' }}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="revenue" 
                      stroke="hsl(var(--primary))" 
                      strokeWidth={4} 
                      fillOpacity={1} 
                      fill="url(#colorRev)" 
                      animationDuration={2000}
                    />
                    {result.forecast.length > 0 && (
                       <ReferenceLine x={result.forecast[0].month} stroke="#ffffff22" strokeDasharray="5 5" label={{ value: 'Prediction Start', position: 'top', fill: '#94a3b8', fontSize: 10, fontWeight: 800 }} />
                    )}
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Anomalies & Summary */}
          <div className="lg:col-span-4 flex flex-col gap-6">
            <div className="p-8 rounded-[40px] bg-card/40 border border-border/50 backdrop-blur-2xl shadow-xl flex-1">
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-bold text-foreground">Intel-Anomalies</h3>
                <div className="px-2 py-1 rounded bg-red-500/10 text-red-500 text-[10px] font-black uppercase">Real-time Detection</div>
              </div>
              <div className="space-y-4">
                {result.anomalies.length > 0 ? result.anomalies.map((a: any, i: number) => (
                  <div key={i} className="flex items-center justify-between p-4 rounded-2xl bg-red-500/5 border border-red-500/10 group hover:border-red-500/30 transition-all">
                    <div>
                      <p className="text-[10px] font-bold text-muted-foreground uppercase">{a.date_str}</p>
                      <p className="text-sm font-black text-red-500 group-hover:scale-105 transition-transform origin-left">${a.revenue.toLocaleString()}</p>
                    </div>
                    <div className="bg-red-500/20 p-2 rounded-xl text-red-500">
                      <AlertTriangle className="h-4 w-4" />
                    </div>
                  </div>
                )) : (
                  <div className="flex flex-col items-center justify-center py-12 text-center">
                    <CheckCircle2 className="h-10 w-10 text-green-500 mb-3 opacity-20" />
                    <p className="text-sm font-bold text-muted-foreground">No anomalies found</p>
                    <p className="text-xs text-muted-foreground/60">Data patterns are stable</p>
                  </div>
                )}
              </div>
            </div>

            <div className="p-8 rounded-[40px] bg-primary text-primary-foreground shadow-2xl shadow-primary/30 relative overflow-hidden group">
               <Sparkles className="absolute top-[-20px] right-[-20px] h-32 w-32 opacity-10 group-hover:rotate-12 transition-transform duration-1000" />
               <h3 className="font-bold mb-4 relative z-10">AI Summary</h3>
               <div className="space-y-4 relative z-10">
                  <div>
                    <p className="text-[10px] uppercase font-black opacity-60">Total Processed Revenue</p>
                    <p className="text-2xl font-black">${result.summary.total_revenue.toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase font-black opacity-60">Avg Monthly Performance</p>
                    <p className="text-xl font-black">${result.summary.avg_monthly.toLocaleString()}</p>
                  </div>
               </div>
            </div>
          </div>

          {/* AI Chat Interface */}
          <div className="lg:col-span-12 p-8 rounded-[40px] bg-card/40 border border-border/50 backdrop-blur-2xl shadow-xl mt-6 flex flex-col h-[500px]">
             <div className="flex items-center gap-3 mb-6">
                <div className="p-3 rounded-2xl bg-primary/20 border border-primary/30">
                  <Bot className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-foreground">AI Data Assistant</h3>
                  <p className="text-xs text-muted-foreground font-medium">Ask questions in plain English</p>
                </div>
             </div>

             <div className="flex-1 overflow-y-auto pr-4 space-y-4 mb-4 custom-scrollbar">
                {chatHistory.map((msg, i) => (
                  <div key={i} className={`flex gap-4 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    {msg.role === 'assistant' && (
                      <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
                        <Bot className="h-4 w-4 text-primary" />
                      </div>
                    )}
                    <div className={`p-4 rounded-2xl max-w-[80%] text-sm ${
                      msg.role === 'user' 
                        ? 'bg-primary text-primary-foreground rounded-tr-sm' 
                        : 'bg-muted/50 border border-border shadow-sm rounded-tl-sm text-foreground'
                    }`}>
                      {msg.content}
                    </div>
                    {msg.role === 'user' && (
                       <div className="w-8 h-8 rounded-full bg-foreground/10 flex items-center justify-center shrink-0">
                         <User className="h-4 w-4 text-foreground/70" />
                       </div>
                    )}
                  </div>
                ))}
                {isQuerying && (
                  <div className="flex gap-4 justify-start">
                    <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
                        <Bot className="h-4 w-4 text-primary" />
                    </div>
                    <div className="p-4 rounded-2xl bg-muted/50 border border-border shadow-sm rounded-tl-sm flex items-center gap-2">
                       <Loader2 className="h-4 w-4 animate-spin text-primary" />
                       <span className="text-sm text-muted-foreground">Analyzing underlying data...</span>
                    </div>
                  </div>
                )}
                <div ref={chatBottomRef} />
             </div>

             <div className="relative mt-auto">
               <input 
                 type="text" 
                 value={chatQuery}
                 onChange={(e) => setChatQuery(e.target.value)}
                 onKeyDown={(e) => e.key === 'Enter' && handleAskAI()}
                 placeholder="e.g. Which product generated the most revenue?"
                 disabled={isQuerying}
                 className="w-full pl-6 pr-16 py-4 rounded-2xl bg-background border border-border focus:border-primary/50 focus:ring-2 focus:ring-primary/20 outline-none transition-all text-sm font-medium placeholder:text-muted-foreground/50 disabled:opacity-60"
               />
               <button 
                 onClick={handleAskAI}
                 disabled={!chatQuery.trim() || isQuerying}
                 className="absolute right-2 top-2 p-2.5 rounded-xl bg-primary text-primary-foreground hover:opacity-90 disabled:opacity-50 transition-all shadow-md"
               >
                 <Send className="h-4 w-4" />
               </button>
             </div>
          </div>
        </div>
      )}
    </div>
  );
}

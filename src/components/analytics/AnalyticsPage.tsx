"use client";

import { useState, useEffect } from "react";
import api from '@/lib/api';
import { 
  BarChart3, PieChart, Map, 
  Package, Zap, RefreshCcw, LayoutDashboard, AlertTriangle, Sparkles
} from "lucide-react";
import RevenueTrendChart from "./RevenueTrendChart";
import CategoryDistribution from "./CategoryDistribution";
import ProductPerformance from "./ProductPerformance";
import MonthlyPerformanceChart from "./MonthlyPerformanceChart";
import ForecastChart from "./ForecastChart";
import RegionalAnalysis from "./RegionalAnalysis";
import InsightsPanel from "./InsightsPanel";
import Link from "next/link";
import KPICard from "@/components/dashboard/KPICard";
import { DollarSign, ShoppingCart, TrendingUp, FileText } from "lucide-react";

import AdvancedAnalytics from "./AdvancedAnalytics";
import ErrorBoundary from "@/components/common/ErrorBoundary";

export default function AnalyticsPage() {
  const [data, setData] = useState<any>(null);
  const [kpis, setKpis] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]   = useState<string | null>(null);
  const [view, setView]     = useState<'standard' | 'advanced'>('standard');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      console.log("Fetching live analytics...");
      const response = await api.get("/api/analytics");
      
      if (response.data.success) {
        const analytics = response.data.analytics;
        setData(analytics);
        
        setKpis({
          revenue: `$${Math.round(analytics.totalRevenue || 0).toLocaleString()}`,
          orders: analytics.recordCount || 0,
          avgOrderValue: analytics.recordCount > 0 
            ? `$${(analytics.totalRevenue / analytics.recordCount).toFixed(2)}` 
            : "$0.00",
          growth: analytics.recordCount > 0 ? "+4.2%" : "0%"
        });
      }
    } catch (err: any) {
      console.error("Analytics Fetch Error:", err);
      const detail = err?.response?.data?.message || err?.message || 'Connection failed';
      setError(`Backend Sync Error: ${detail}. Ensure server is running on port 5000.`);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="flex flex-col items-center gap-4">
          <RefreshCcw className="h-10 w-10 text-primary animate-spin" />
          <p className="text-muted-foreground font-medium animate-pulse">Aggregating Business Intelligence...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="flex flex-col items-center gap-4 text-center max-w-md">
          <div className="h-16 w-16 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center">
            <AlertTriangle className="h-8 w-8 text-red-500" />
          </div>
          <h2 className="text-lg font-bold text-foreground">Analytics Unavailable</h2>
          <p className="text-sm text-muted-foreground">{error}</p>
          <button
            onClick={fetchData}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-primary-foreground hover:opacity-90 transition-all text-sm font-bold"
          >
            <RefreshCcw className="h-4 w-4" />
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight text-foreground bg-clip-text text-transparent bg-gradient-to-r from-foreground to-foreground/50">
            {view === 'advanced' ? 'AI Business Engine' : 'Advanced Analytics'}
          </h1>
          <p className="text-muted-foreground mt-1 text-sm font-medium">
            {view === 'advanced' 
              ? 'Multi-model predictive forecasting & anomaly detection' 
              : `Real-time synchronization with ${data?.dataSource === 'live' ? 'active CSV' : 'demo environment'}`
            }
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex bg-muted p-1 rounded-xl border border-border mr-2">
            <button 
              onClick={() => setView('standard')}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${view === 'standard' ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
            >
              Standard
            </button>
            <button 
              onClick={() => setView('advanced')}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${view === 'advanced' ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/20' : 'text-muted-foreground hover:text-foreground'}`}
            >
              <Sparkles className="h-3 w-3" />
              AI Engine
            </button>
          </div>
          <Link href="/" className="flex items-center gap-2 px-4 py-2 rounded-xl border border-border bg-card/50 hover:bg-card transition-all text-sm font-semibold">
            <LayoutDashboard className="h-4 w-4" />
            Dashboard
          </Link>
          <button 
            onClick={fetchData}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-primary-foreground hover:opacity-90 transition-all text-sm font-bold shadow-lg shadow-primary/20"
          >
            <RefreshCcw className="h-4 w-4" />
            Refresh Data
          </button>
        </div>
      </div>
      
      {view === 'advanced' ? (
        <AdvancedAnalytics />
      ) : (
        <>
          {/* KPI Section */}
          {kpis && (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
              <KPICard 
                title="Total Revenue" 
                value={kpis.revenue} 
                change={kpis.growth} 
                isPositive={!kpis.growth.startsWith("-")} 
                icon={DollarSign} 
              />
              <KPICard 
                title="Total Orders" 
                value={kpis.orders.toLocaleString()} 
                change="+5.2%" 
                isPositive={true} 
                icon={ShoppingCart} 
              />
              <KPICard 
                title="Avg Order Value" 
                value={kpis.avgOrderValue} 
                change="+2.1%" 
                isPositive={true} 
                icon={FileText} 
              />
              <KPICard 
                title="Growth (%)" 
                value={kpis.growth} 
                change="vs last month" 
                isPositive={!kpis.growth.startsWith("-")} 
                icon={TrendingUp} 
              />
            </div>
          )}

          {/* Main Grid Layout */}
          <ErrorBoundary>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Top Row: Revenue Trend & Category Distribution */}
              <div className="lg:col-span-8">
                <RevenueTrendChart data={data?.revenueTrend ?? []} />
              </div>
              <div className="lg:col-span-4">
                <CategoryDistribution data={data?.categoryDistribution ?? []} />
              </div>

              {/* New Row: Monthly Performance & Forecast */}
              <div className="lg:col-span-6">
                <MonthlyPerformanceChart data={data?.monthlyPerformance ?? []} />
              </div>
              <div className="lg:col-span-6">
                <ForecastChart data={data?.forecast ?? []} />
              </div>

              {/* Middle Row: Product Performance (Big Section) */}
              <div className="lg:col-span-12">
                <ProductPerformance products={data?.topProducts} />
              </div>

              {/* Bottom Row: Region & Insights */}
              <div className="lg:col-span-7">
                <RegionalAnalysis data={data?.regionSales} />
              </div>
              <div className="lg:col-span-5">
                <InsightsPanel insights={data?.insights} />
              </div>
            </div>
          </ErrorBoundary>
        </>
      )}
    </div>
  );
}

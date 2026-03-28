"use client";

import { useState, useEffect } from "react";
import Header from "@/components/layout/Header";
import KPICard from "@/components/dashboard/KPICard";
import RevenueChart from "@/components/dashboard/RevenueChart";
import CategoryChart from "@/components/dashboard/CategoryChart";
import AIInsights from "@/components/dashboard/AIInsights";
import api from "@/lib/api";
import { DollarSign, ShoppingCart, TrendingUp, FileText, RefreshCw, Loader2 } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import LoginForm from "@/components/auth/LoginForm";

export default function Page() {
  const { user, loading: authLoading } = useAuth();
  const [kpis, setKpis] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      fetchKPIs();
    }
  }, [user]);

  const fetchKPIs = async () => {
    setLoading(true);
    try {
      const res = await api.get("/api/dashboard/kpis");
      setKpis(res.data);
    } catch (err) {
      console.error("Failed to fetch KPIs:", err);
      setError("Could not load dashboard metrics.");
    } finally {
      setLoading(false);
    }
  };

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#020617]">
        <Loader2 className="h-12 w-12 text-[#FF9900] animate-spin" />
      </div>
    );
  }

  if (!user) {
    return <LoginForm />;
  }

  return (
    <main className="flex min-h-screen flex-col bg-background">
      <Header />
      
      <div className="flex-1 p-8 pt-6 space-y-8 animate-in fade-in duration-700">
        <div className="flex items-center justify-between space-y-2">
          <div>
            <h2 className="text-3xl font-bold tracking-tight text-[#f8fafc]">Executive Dashboard</h2>
            <p className="text-[#94a3b8] mt-1">Real-time business intelligence and predictive analysis.</p>
          </div>
          <div className="flex items-center space-x-2">
            <button 
              onClick={fetchKPIs}
              className="flex items-center gap-2 rounded-xl bg-[#334155]/40 px-4 py-2 text-sm font-semibold text-[#f8fafc] border border-[#334155]/60 hover:bg-[#334155] transition-all"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
              Sync Data
            </button>
          </div>
        </div>

        {/* KPI Section */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <KPICard 
            title="Total Revenue" 
            value={kpis?.revenue || "$0"} 
            change={kpis?.growth || "+0%"} 
            isPositive={!(kpis?.growth || "").startsWith("-")} 
            icon={DollarSign} 
          />
          <KPICard 
            title="Total Orders" 
            value={kpis?.orders?.toLocaleString() || "0"} 
            change="+12.5%" 
            isPositive={true} 
            icon={ShoppingCart} 
          />
          <KPICard 
            title="Avg Order Value" 
            value={kpis?.avgOrderValue || "$0.00"} 
            change="+2.4%" 
            isPositive={true} 
            icon={FileText} 
          />
          <KPICard 
            title="Growth Rate" 
            value={kpis?.growth || "0%"} 
            change="vs last month" 
            isPositive={true} 
            icon={TrendingUp} 
          />
        </div>

        {/* Main Dashboard Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8">
            <RevenueChart />
          </div>
          <div className="lg:col-span-4">
            <AIInsights />
          </div>
          <div className="lg:col-span-12">
            <CategoryChart />
          </div>
        </div>
      </div>
    </main>
  );
}

"use client";

import Header from "@/components/layout/Header";
import Sidebar from "@/components/layout/Sidebar";
import { Bell, AlertTriangle, CheckCircle2, Info } from "lucide-react";

export default function AlertsPage() {
  const alerts = [
    { 
      id: 1, 
      title: "Platform Scalability", 
      description: "Your data processing has increased by 15% this week. Consider upgrading your node.", 
      type: "info",
      time: "2h ago"
    },
    { 
      id: 2, 
      title: "Large Dataset Detected", 
      description: "Your dataset has grown significantly. Running an optimization index now.", 
      type: "success",
      time: "5h ago"
    },
    { 
      id: 3, 
      title: "Missing Column Mapping", 
      description: "The AI was unsure about the 'Region' column in your last upload. Please verify.", 
      type: "warning",
      time: "1d ago"
    }
  ];

  return (
    <main className="flex min-h-screen bg-background text-foreground">
      <Sidebar />
      <div className="flex-1 flex flex-col ml-[320px]">
        <Header />
        <div className="flex-1 p-8 pt-6">
          <div className="max-w-4xl mx-auto space-y-8">
            <div className="flex flex-col gap-2">
              <h1 className="text-4xl font-extrabold tracking-tight flex items-center gap-3">
                <Bell className="h-10 w-10 text-primary" />
                Alerts & Notifications
              </h1>
              <p className="text-muted-foreground text-lg">
                Stay informed about your business intelligence pipeline and data anomalies.
              </p>
            </div>
            
            <div className="space-y-4">
              {alerts.map((alert) => (
                <div 
                  key={alert.id}
                  className="p-5 rounded-2xl border border-border bg-card/50 backdrop-blur-md flex gap-4 transition-all hover:border-primary/30"
                >
                  <div className={`mt-1 p-2 rounded-xl h-fit ${
                    alert.type === 'info' ? 'bg-blue-500/10 text-blue-500' :
                    alert.type === 'success' ? 'bg-emerald-500/10 text-emerald-500' :
                    'bg-amber-500/10 text-amber-500'
                  }`}>
                    {alert.type === 'info' ? <Info className="h-5 w-5" /> :
                     alert.type === 'success' ? <CheckCircle2 className="h-5 w-5" /> :
                     <AlertTriangle className="h-5 w-5" />}
                  </div>
                  <div className="flex-1">
                    <div className="flex justify-between items-start">
                      <h3 className="font-bold text-lg">{alert.title}</h3>
                      <span className="text-xs text-muted-foreground font-medium">{alert.time}</span>
                    </div>
                    <p className="text-muted-foreground mt-1 leading-relaxed">{alert.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

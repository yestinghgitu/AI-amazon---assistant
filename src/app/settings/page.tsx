"use client";

import { useState } from "react";
import Header from "@/components/layout/Header";
import { 
  User, 
  Cpu, 
  Shield, 
  Bell, 
  Save, 
  Globe, 
  Key, 
  Zap, 
  Lock,
  Eye,
  Settings as SettingsIcon,
  CheckCircle2
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";

export default function SettingsPage() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("profile");
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const handleSave = () => {
    setIsSaving(true);
    setTimeout(() => {
      setIsSaving(false);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    }, 1200);
  };

  const tabs = [
    { id: "profile", label: "Profile", icon: User },
    { id: "ai", label: "AI & Neural", icon: Cpu },
    { id: "security", label: "Security", icon: Shield },
    { id: "notifications", label: "Alerts", icon: Bell },
  ];

  return (
    <main className="flex flex-col min-h-screen">
      <Header />

      <div className="flex-1 p-6 sm:p-8 pt-6 space-y-10 animate-in fade-in duration-700">
        {/* Page Title */}
        <div className="flex flex-col gap-1.5 px-1">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-primary/10 border border-primary/20">
              <SettingsIcon className="h-6 w-6 text-primary" />
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#f8fafc]">
              System Settings
            </h1>
          </div>
          <p className="text-[#94a3b8] text-base sm:text-lg max-w-2xl mt-1">
            Configure your AI workstation preferences and security protocols.
          </p>
        </div>

        {/* Settings Container */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Sidebar Navigation (Tabs) */}
          <div className="lg:col-span-3 space-y-2">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all border ${
                  activeTab === tab.id
                    ? "bg-primary text-primary-foreground border-primary shadow-lg shadow-primary/20"
                    : "bg-[#0f172a]/40 border-[#334155]/30 text-[#64748b] hover:text-[#94a3b8] hover:bg-[#1e293b]/60"
                }`}
              >
                <tab.icon className="h-5 w-5" />
                {tab.label}
              </button>
            ))}
          </div>

          {/* Content Area */}
          <div className="lg:col-span-9">
            <div className="rounded-3xl border border-[#334155]/40 bg-[#0f172a]/60 backdrop-blur-3xl overflow-hidden shadow-2xl transition-all duration-500">
              
              {/* Profile Section */}
              {activeTab === "profile" && (
                <div className="p-8 space-y-8 animate-in slide-in-from-right-4 duration-500">
                  <div className="flex items-center gap-6 pb-6 border-b border-[#334155]/30">
                    <div className="h-24 w-24 rounded-3xl bg-gradient-to-br from-[#1e293b] to-[#0f172a] border-4 border-[#334155]/60 flex items-center justify-center text-3xl font-black text-[#FF9900] shadow-[0_0_30px_rgba(255,153,0,0.15)]">
                      {user?.name.slice(0, 2).toUpperCase() || "AD"}
                    </div>
                    <div className="space-y-1">
                      <h3 className="text-2xl font-bold text-white">{user?.name || "Admin"}</h3>
                      <p className="text-[#94a3b8] text-sm uppercase tracking-widest font-bold">Executive Access Level</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-[10px] uppercase font-black tracking-widest text-[#64748b] ml-1">Full Name</label>
                      <input 
                        type="text" 
                        defaultValue={user?.name}
                        className="w-full bg-[#0a1628]/80 border border-[#334155]/50 rounded-2xl px-4 py-3.5 text-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50 transition-all font-medium"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] uppercase font-black tracking-widest text-[#64748b] ml-1">Email Address</label>
                      <input 
                        type="email" 
                        defaultValue={user?.email}
                        className="w-full bg-[#0a1628]/80 border border-[#334155]/50 rounded-2xl px-4 py-3.5 text-[#64748b] cursor-not-allowed font-medium"
                        disabled
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] uppercase font-black tracking-widest text-[#64748b] ml-1">Role Designation</label>
                    <div className="flex items-center gap-3 bg-[#0a1628]/80 border border-[#334155]/50 rounded-2xl px-4 py-3.5 text-white/80 font-semibold italic">
                      <Shield className="h-5 w-5 text-emerald-500" />
                      {user?.role || "Global Administrator"}
                    </div>
                  </div>
                </div>
              )}

              {/* AI & Neural Section */}
              {activeTab === "ai" && (
                <div className="p-8 space-y-8 animate-in slide-in-from-right-4 duration-500">
                  <div className="flex items-center gap-4 pb-6 border-b border-[#334155]/30">
                    <div className="p-2.5 rounded-xl bg-primary/10">
                      <Cpu className="h-6 w-6 text-primary" />
                    </div>
                    <h3 className="text-xl font-bold text-white">Neural Processing Preferences</h3>
                  </div>

                  <div className="space-y-6">
                    <div className="flex flex-col gap-2">
                      <label className="text-[10px] uppercase font-black tracking-widest text-[#64748b] ml-1">Default Reasoning Model</label>
                      <select className="w-full bg-[#0a1628]/80 border border-[#334155]/50 rounded-2xl px-4 py-3.5 text-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50 transition-all font-medium appearance-none">
                        <option>llama-3.3-70b-versatile (Recommended)</option>
                        <option>llama-3.1-405b</option>
                        <option>mixtral-8x7b-32768</option>
                      </select>
                    </div>

                    <div className="space-y-4">
                      <div className="flex justify-between items-center px-1">
                        <label className="text-[10px] uppercase font-black tracking-widest text-[#64748b]">Creativity (Temperature)</label>
                        <span className="text-xs font-bold text-primary">0.2</span>
                      </div>
                      <div className="h-2 w-full bg-[#1e293b] rounded-full overflow-hidden">
                        <div className="h-full bg-primary w-[20%] shadow-[0_0_12px_rgba(255,153,0,0.5)]" />
                      </div>
                      <div className="flex justify-between text-[9px] text-[#475569] px-1">
                        <span>PRECISE</span>
                        <span>BALANCED</span>
                        <span>CREATIVE</span>
                      </div>
                    </div>

                    <div className="pt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="p-4 rounded-2xl border border-[#334155]/40 bg-emerald-500/5 flex items-center gap-4">
                        <Zap className="h-6 w-6 text-emerald-400" />
                        <div>
                          <p className="text-xs font-black text-white">Neural Turbo</p>
                          <p className="text-[10px] text-[#94a3b8]">Prioritize processing speed</p>
                        </div>
                        <div className="ml-auto w-10 h-6 bg-emerald-500 rounded-full relative">
                          <div className="absolute top-1 right-1 h-4 w-4 bg-white rounded-full shadow-md" />
                        </div>
                      </div>
                      <div className="p-4 rounded-2xl border border-[#334155]/40 bg-blue-500/5 flex items-center gap-4 opacity-50">
                        <Globe className="h-6 w-6 text-blue-400" />
                        <div>
                          <p className="text-xs font-black text-white">Live Search</p>
                          <p className="text-[10px] text-[#94a3b8]">Real-time web verification</p>
                        </div>
                        <div className="ml-auto w-10 h-6 bg-[#334155] rounded-full relative">
                          <div className="absolute top-1 left-1 h-4 w-4 bg-slate-500 rounded-full shadow-md" />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Security Section */}
              {activeTab === "security" && (
                <div className="p-8 space-y-8 animate-in slide-in-from-right-4 duration-500">
                  <div className="flex items-center gap-4 pb-6 border-b border-[#334155]/30">
                    <div className="p-2.5 rounded-xl bg-rose-500/10">
                      <Lock className="h-6 w-6 text-rose-500" />
                    </div>
                    <h3 className="text-xl font-bold text-white">Security Protocols</h3>
                  </div>

                  <div className="space-y-6">
                    <button className="w-full flex items-center justify-between p-5 rounded-2xl border border-[#334155]/50 bg-[#1e293b]/20 hover:bg-[#1e293b]/40 hover:border-primary/40 transition-all text-left">
                      <div className="flex items-center gap-4">
                        <Key className="h-6 w-6 text-[#94a3b8]" />
                        <div>
                          <p className="text-sm font-bold text-white">Change Master Password</p>
                          <p className="text-xs text-[#64748b]">Update your terminal access credentials</p>
                        </div>
                      </div>
                      <Eye className="h-5 w-5 text-[#475569]" />
                    </button>

                    <button className="w-full flex items-center justify-between p-5 rounded-2xl border border-[#334155]/50 bg-[#1e293b]/20 hover:bg-[#1e293b]/40 hover:border-primary/40 transition-all text-left">
                      <div className="flex items-center gap-4">
                        <Shield className="h-6 w-6 text-[#94a3b8]" />
                        <div>
                          <p className="text-sm font-bold text-white">Two-Factor Authentication</p>
                          <p className="text-xs text-[#64748b]">Enhanced neural-id verification</p>
                        </div>
                      </div>
                      <span className="text-[10px] font-black text-emerald-500 uppercase tracking-widest bg-emerald-500/10 px-2 py-1 rounded-lg">ENABLED</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Alerts Section */}
              {activeTab === "notifications" && (
                <div className="p-8 space-y-8 animate-in slide-in-from-right-4 duration-500">
                  <div className="flex items-center gap-4 pb-6 border-b border-[#334155]/30">
                    <div className="p-2.5 rounded-xl bg-amber-500/10">
                      <Bell className="h-6 w-6 text-amber-500" />
                    </div>
                    <h3 className="text-xl font-bold text-white">System Alert Configuration</h3>
                  </div>

                  <div className="space-y-5">
                    {[
                      { title: "Anomaly Detection", desc: "Alert when AI detects statistical outliers", active: true },
                      { title: "Strategic Reports", desc: "Monthly AI-generated executive summaries", active: true },
                      { title: "Neural Sync", desc: "Status updates for model recalibrations", active: false },
                      { title: "Data Ingestion", desc: "Real-time CSV parsing status updates", active: true },
                    ].map((item, idx) => (
                      <div key={idx} className="flex items-center justify-between p-4 rounded-2xl bg-[#0a1628]/60 border border-[#334155]/30">
                        <div>
                          <p className="text-sm font-bold text-white">{item.title}</p>
                          <p className="text-xs text-[#64748b]">{item.desc}</p>
                        </div>
                        <div className={`w-10 h-6 rounded-full relative transition-colors ${item.active ? 'bg-primary' : 'bg-[#334155]'}`}>
                          <div className={`absolute top-1 h-4 w-4 bg-white rounded-full transition-all shadow-md ${item.active ? 'right-1' : 'left-1'}`} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Action Bar */}
              <div className="p-6 bg-[#1e293b]/30 border-t border-[#334155]/40 flex justify-end">
                <button
                  onClick={handleSave}
                  disabled={isSaving}
                  className={`flex items-center gap-2 px-8 py-3 rounded-2xl text-sm font-black transition-all shadow-2xl ${
                    saveSuccess 
                      ? "bg-emerald-500 text-white" 
                      : "bg-primary text-primary-foreground hover:scale-105 active:scale-95 disabled:opacity-50"
                  }`}
                >
                  {saveSuccess ? (
                    <>
                      <CheckCircle2 className="h-5 w-5" />
                      SYSTEM UPDATED
                    </>
                  ) : isSaving ? (
                    "UPLOADING PREFERENCES..."
                  ) : (
                    <>
                      <Save className="h-5 w-5" />
                      SAVE REVISIONS
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

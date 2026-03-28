"use client";

import { useState, useEffect } from "react";
import api from "@/lib/api";
import { Search, User, ChevronDown, Bell, MessageSquare, LogOut, CheckCircle, Info, AlertTriangle } from "lucide-react";
import Logo from "./Logo";
import { useAuth } from "@/context/AuthContext";

export default function Header() {
  const { user, logout } = useAuth();
  const [notifications, setNotifications] = useState<any[]>([]);
  const [messages, setMessages] = useState<any[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showMessages, setShowMessages] = useState(false);
  const [showProfile, setShowProfile] = useState(false);

  useEffect(() => {
    if (user) {
      fetchNotifications();
      fetchMessages();
    }
  }, [user]);

  const fetchNotifications = async () => {
    try {
      const res = await api.get("/api/notifications");
      setNotifications(res.data);
    } catch (err) {
      console.error("Failed to fetch notifications");
    }
  };

  const fetchMessages = async () => {
    try {
      const res = await api.get("/api/messages");
      setMessages(res.data);
    } catch (err) {
      console.error("Failed to fetch messages");
    }
  };

  const markNotificationRead = async (id: string) => {
    try {
      await api.patch(`/api/notifications/${id}/read`);
      fetchNotifications();
    } catch (err) {
      console.error("Failed to mark read");
    }
  };

  return (
    <header className="sticky top-0 z-50 flex h-20 w-full items-center border-b border-[#334155]/30 bg-[#060e1e]/60 px-8 backdrop-blur-2xl shadow-[0_4px_40px_rgba(0,0,0,0.25)] transition-all duration-500">
      {/* Left side: Search & Stats */}
      <div className="flex-1 hidden sm:flex items-center gap-6">
        <div className="relative group hidden lg:block">
          <div className="relative flex w-64 bg-[#111a2e]/40 rounded-xl items-center px-4 py-2 border border-[#334155]/60 group-focus-within:border-[#FF9900]/40 transition-all shadow-inner">
            <Search className="h-4 w-4 text-[#64748b] group-focus-within:text-[#FF9900]" />
            <input 
              type="text" 
              placeholder="Search..." 
              className="bg-transparent border-none text-xs focus:outline-none text-[#f8fafc] placeholder-[#475569] w-full ml-3"
            />
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Messages Toggle */}
          <div className="relative">
            <button 
              onClick={() => { setShowMessages(!showMessages); setShowNotifications(false); setShowProfile(false); }}
              className={`p-2.5 rounded-xl border transition-all group ${showMessages ? 'bg-primary/20 border-primary/40 text-primary' : 'bg-[#1e293b]/30 border-[#334155]/40 text-[#94a3b8] hover:text-[#f8fafc] hover:bg-primary/10 hover:border-primary/30'}`}
            >
              <MessageSquare className="h-5 w-5 group-hover:scale-110 transition-transform" />
              {messages.length > 0 && <span className="absolute -top-1 -right-1 h-2.5 w-2.5 bg-sky-500 rounded-full border-2 border-[#060e1e]" />}
            </button>
          </div>

          {/* Notifications Toggle */}
          <div className="relative">
            <button 
              onClick={() => { setShowNotifications(!showNotifications); setShowMessages(false); setShowProfile(false); }}
              className={`p-2.5 rounded-xl border transition-all group ${showNotifications ? 'bg-[#FF9900]/20 border-[#FF9900]/40 text-[#FF9900]' : 'bg-[#1e293b]/30 border-[#334155]/40 text-[#94a3b8] hover:text-[#f8fafc] hover:bg-primary/10 hover:border-primary/30'}`}
            >
              <Bell className="h-5 w-5 group-hover:scale-110 transition-transform" />
              {notifications.filter(n => !n.read).length > 0 && <span className="absolute -top-1 -right-1 h-2.5 w-2.5 bg-[#FF9900] rounded-full border-2 border-[#060e1e] animate-pulse" />}
            </button>
          </div>
        </div>
      </div>

      {/* Center: Branding Logo */}
      <div className="flex-shrink-0">
        <Logo />
      </div>

      {/* Right side: Admin Profile */}
      <div className="flex-1 flex items-center justify-end">

        {/* User Profile */}
        <div className="relative">
          <div 
            onClick={() => { setShowProfile(!showProfile); setShowNotifications(false); setShowMessages(false); }}
            className="flex items-center gap-3 rounded-2xl border border-[#334155]/60 bg-[#111a2e]/40 p-1.5 transition-all hover:bg-[#1e293b]/60 hover:border-[#FF9900]/30 cursor-pointer group shadow-lg"
          >
            <div className="relative">
              <div className={`absolute inset-0 bg-[#FF9900] rounded-xl blur-lg transition-opacity ${showProfile ? 'opacity-30' : 'opacity-0 group-hover:opacity-20'}`} />
              <div className={`h-9 w-9 rounded-xl bg-gradient-to-br from-[#1e293b] to-[#0f172a] border flex items-center justify-center text-xs font-black text-[#FF9900] shadow-inner transition-all ${showProfile ? 'border-[#FF9900]/50 scale-95' : 'border-[#334155] group-hover:border-[#FF9900]/40'}`}>
                {user?.name.slice(0, 2).toUpperCase() || "AD"}
              </div>
            </div>
            <div className="flex flex-col pr-3 hidden sm:flex">
              <span className="text-xs font-bold text-[#f8fafc] truncate max-w-[100px]">{user?.name || "Admin Dashboard"}</span>
              <span className="text-[10px] text-[#475569] font-bold uppercase tracking-wider">{user?.role || "EXECUTIVE"}</span>
            </div>
            <ChevronDown className={`h-4 w-4 text-[#475569] mr-1 transition-transform duration-300 ${showProfile ? 'rotate-180' : ''}`} />
          </div>

          {showProfile && (
            <div className="absolute top-full right-0 mt-3 w-56 bg-[#0f172a]/95 backdrop-blur-3xl border border-[#334155]/60 rounded-2xl shadow-2xl p-2 animate-in fade-in slide-in-from-top-2">
              <div className="p-3 border-b border-[#334155]/40 mb-1">
                <p className="text-[10px] text-[#FF9900] font-black uppercase tracking-widest mb-1 leading-none">Status: Online</p>
                <p className="text-sm font-bold text-white truncate">{user?.email}</p>
              </div>
              <button 
                onClick={logout}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold text-red-400 hover:bg-red-500/10 transition-colors group"
              >
                <LogOut className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
                Terminate Session
              </button>
            </div>
          )}
        </div>

      </div>
    </header>
  );
}

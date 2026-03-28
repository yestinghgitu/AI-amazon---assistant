"use client";

import React from "react";

export default function Logo({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center gap-3 group cursor-pointer ${className} animate-in fade-in slide-in-from-top-4 duration-1000`}>
      <div className="relative">
        {/* Glow Effect */}
        <div className="absolute inset-0 bg-gradient-to-br from-[#FF9900] to-[#FFD700] blur-xl opacity-20 group-hover:opacity-40 transition-opacity duration-500" />
        
        {/* Logo Icon */}
        <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#0f172a] to-[#1e293b] border border-[#FF9900]/40 shadow-2xl group-hover:border-[#FF9900]/80 transition-all duration-500 overflow-hidden">
          {/* Internal Glow */}
          <div className="absolute inset-0 bg-gradient-to-tr from-[#FF9900]/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          
          {/* Amazon "a" smile logo */}
          <div className="relative flex flex-col items-center justify-center translate-y-1">
            <span className="text-2xl font-black text-white leading-none scale-125 select-none font-sans">a</span>
            <svg 
              viewBox="0 0 40 12" 
              fill="none" 
              className="h-2.5 w-7 text-[#FF9900] -mt-1 drop-shadow-[0_0_4px_rgba(255,153,0,0.6)] transition-transform duration-500 group-hover:scale-110"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path 
                d="M2 2C10 8 30 8 38 2" 
                stroke="currentColor" 
                strokeWidth="3" 
                strokeLinecap="round" 
              />
              <path 
                d="M34 2L39 3L37 9" 
                stroke="currentColor" 
                strokeWidth="3" 
                strokeLinecap="round" 
                strokeLinejoin="round" 
              />
            </svg>
          </div>
        </div>
      </div>

      <div className="flex flex-col">
        <div className="flex items-center gap-1">
          <span className="text-xl font-black tracking-tighter text-white sm:text-2xl">
            AI <span className="bg-gradient-to-r from-[#FF9900] to-[#FF9900] bg-clip-text text-transparent">AMAZON</span>
          </span>
        </div>
      </div>
    </div>
  );
}

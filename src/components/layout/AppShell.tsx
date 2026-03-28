"use client";

import React from "react";
import { useAuth } from "@/context/AuthContext";
import Sidebar from "./Sidebar";
import { usePathname } from "next/navigation";

export default function AppShell({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const pathname = usePathname();

  // Define public routes where the sidebar should not be shown
  const isPublicRoute = pathname === "/login" || pathname === "/signup";
  
  // Actually, based on the requirements, it should only show AFTER login.
  // So if there is no user, we don't show it, regardless of the route (except maybe during loading).
  const showSidebar = !loading && user;

  return (
    <div className="relative z-10 flex w-full">
      {showSidebar && <Sidebar />}
      <div className={`flex-1 transition-all duration-500 ${showSidebar ? "lg:ml-[320px]" : "ml-0"}`}>
        {children}
      </div>
    </div>
  );
}

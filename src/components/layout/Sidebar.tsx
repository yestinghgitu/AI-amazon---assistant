"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import CsvUpload from "@/components/dashboard/CsvUpload";
import { 
  LayoutDashboard, 
  BarChart3, 
  Sparkles, 
  Bell, 
  Settings,
  BrainCircuit
} from "lucide-react";
import Logo from "./Logo";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const navItems = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard },
  { name: "Analytics", href: "/analytics", icon: BarChart3 },
  { name: "AI Insights", href: "/insights", icon: Sparkles },
  { name: "Alerts", href: "/alerts", icon: Bell },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed left-0 top-0 z-40 h-screen w-[320px] border-r border-border bg-background/50 backdrop-blur-xl overflow-y-auto">
      <div className="flex min-h-full flex-col px-3 py-4">
        <div className="mb-10 flex items-center px-1">
          <Logo className="scale-90 origin-left" />
        </div>
        
        <nav className="flex-1 space-y-1 mb-6">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  "flex items-center rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  isActive 
                    ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20" 
                    : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                )}
              >
                <item.icon className="mr-3 h-5 w-5" />
                {item.name}
              </Link>
            );
          })}
        </nav>

        <div className="px-2 mb-6">
          <CsvUpload />
        </div>

        <div className="mt-auto pt-4 border-t border-border">
          <Link
            href="/settings"
            className="flex items-center rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors"
          >
            <Settings className="mr-3 h-5 w-5" />
            Settings
          </Link>
        </div>
      </div>
    </aside>
  );
}

import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";

import { AuthProvider } from '@/context/AuthContext';
import AppShell from "@/components/layout/AppShell";
import AIAssistant from "@/components/ai/AIAssistant";
import ErrorBoundary from "@/components/common/ErrorBoundary";

export const metadata: Metadata = {
  title: "AIBiz Intel | AI Business Intelligence Dashboard",
  description: "Modern AI-powered business intelligence platform",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <head>
        <Script id="console-suppressor" strategy="afterInteractive">
          {`
            const originalError = console.error;
            console.error = (...args) => {
              if (args[0] && typeof args[0] === 'string' && (args[0].includes('WELLDONE Wallet') || args[0].includes('chrome-extension'))) {
                return;
              }
              originalError(...args);
            };
          `}
        </Script>
      </head>
      <body className="antialiased font-sans">
        <AuthProvider>
          <div className="flex min-h-screen bg-[#060b13] text-[#f8fafc] relative overflow-hidden">
            {/* Subtle Glowing Background Effects */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
              <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-[#1e293b]/40 blur-[120px]" />
              <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] rounded-full bg-[#FF9900]/10 blur-[150px]" />
              <div className="absolute top-[40%] right-[20%] w-[30%] h-[30%] rounded-full bg-[#3b82f6]/5 blur-[100px]" />
              
              {/* Subtle Grid Pattern overlay */}
              <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:32px_32px] opacity-20" />
            </div>

            <AppShell>
              <ErrorBoundary>
                {children}
              </ErrorBoundary>
              <AIAssistant />
            </AppShell>
          </div>
        </AuthProvider>
      </body>
    </html>
  );
}

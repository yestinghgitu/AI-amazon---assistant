"use client";

import Header from "@/components/layout/Header";
import AnalyticsPage from "@/components/analytics/AnalyticsPage";

export default function Page() {
  return (
    <main className="flex flex-col min-h-screen">
      <Header />
      <div className="flex-1 p-8 pt-6 bg-background">
        <AnalyticsPage />
      </div>
    </main>
  );
}

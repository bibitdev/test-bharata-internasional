// src/app/dashboard/layout.tsx
// Dashboard shell — provides sidebar + header wrapper for all dashboard pages.

import Sidebar from "@/components/layout/Sidebar";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Dashboard — StokDash",
};

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen bg-[#0f1117]">
      <Sidebar />
      <div className="flex-1 flex flex-col ml-0 lg:ml-[260px] transition-all duration-300">
        <main className="flex-1 p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}

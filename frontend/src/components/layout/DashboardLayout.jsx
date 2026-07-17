import React, {useState} from "react";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";
import { Outlet } from "react-router-dom";
import AIChatDock from "@/components/ai/AIChatDock";

export default function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  return (
    <div className="min-h-screen flex bg-[#05050A] text-zinc-100">
      <Sidebar mobileOpen={sidebarOpen} onClose={() => setSidebarOpen(false)}/>
      <div className="flex-1 flex flex-col min-w-0">
        <Topbar onOpenSidebar={() => setSidebarOpen(true)}/>
        <main className="flex-1 p-4 md:p-6 relative" data-testid="main-content">
          <div className="max-w-[1600px] mx-auto rise-in">
            <Outlet />
          </div>
        </main>
      </div>
      <AIChatDock />
    </div>
  );
}

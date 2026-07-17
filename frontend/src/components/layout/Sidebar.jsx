import React from "react";
import { NavLink, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import {
  LayoutDashboard, Map, Users, Bus, Leaf, ShieldAlert, Accessibility,
  Bot, LogOut, Radio, Trophy, Building2, Sparkles,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";

const ROLE_NAV = {
  fan: [
    { to: "/app", label: "My Match", icon: LayoutDashboard, testid: "nav-dashboard" },
    { to: "/app/navigator", label: "Stadium Navigator", icon: Map, testid: "nav-navigator" },
    { to: "/app/transport", label: "Transport", icon: Bus, testid: "nav-transport" },
    { to: "/app/assistant", label: "AI Assistant", icon: Bot, testid: "nav-assistant" },
    { to: "/app/recap", label: "AI Match Recap", icon: Sparkles, testid: "nav-recap" },
    { to: "/app/accessibility", label: "Accessibility", icon: Accessibility, testid: "nav-a11y" },
  ],
  organizer: [
    { to: "/app", label: "Command Center", icon: LayoutDashboard, testid: "nav-dashboard" },
    { to: "/app/crowd", label: "Crowd Intelligence", icon: Radio, testid: "nav-crowd" },
    { to: "/app/operations", label: "Operations", icon: ShieldAlert, testid: "nav-ops" },
    { to: "/app/transport", label: "Transport", icon: Bus, testid: "nav-transport" },
    { to: "/app/sustainability", label: "Sustainability", icon: Leaf, testid: "nav-sustain" },
    { to: "/app/navigator", label: "Stadium Map", icon: Map, testid: "nav-navigator" },
    { to: "/app/assistant", label: "AI Co-Pilot", icon: Bot, testid: "nav-assistant" },
    { to: "/app/recap", label: "AI Match Recap", icon: Sparkles, testid: "nav-recap" },
  ],
  volunteer: [
    { to: "/app", label: "My Shift", icon: LayoutDashboard, testid: "nav-dashboard" },
    { to: "/app/operations", label: "Task Feed", icon: Users, testid: "nav-ops" },
    { to: "/app/navigator", label: "Stadium Map", icon: Map, testid: "nav-navigator" },
    { to: "/app/assistant", label: "AI Buddy", icon: Bot, testid: "nav-assistant" },
    { to: "/app/accessibility", label: "Accessibility", icon: Accessibility, testid: "nav-a11y" },
  ],
  staff: [
    { to: "/app", label: "Ops Console", icon: LayoutDashboard, testid: "nav-dashboard" },
    { to: "/app/operations", label: "Incidents", icon: ShieldAlert, testid: "nav-ops" },
    { to: "/app/crowd", label: "Crowd Heatmap", icon: Radio, testid: "nav-crowd" },
    { to: "/app/navigator", label: "Stadium Map", icon: Map, testid: "nav-navigator" },
    { to: "/app/assistant", label: "AI Command", icon: Bot, testid: "nav-assistant" },
  ],
};

export default function Sidebar({mobileOpen = false, onClose = () => {},}) {
  const { user, signOut, updateRole } = useAuth();
  const loc = useLocation();
  const items = ROLE_NAV[user?.role || "fan"];

  return (
    <>
    <aside className={`fixed md:relative top-0 left-0 h-screen w-64 z-50 bg-[#08080f]/95 backdrop-blur-md border-r border-white/5 transform transition-transform duration-300 ${mobileOpen ? "translate-x-0" : "-translate-x-full"} md:translate-x-0 md:flex flex-col` }>
      <div className="px-5 py-5 flex items-center gap-2 border-b border-white/5">
        <div className="w-8 h-8 rounded-md bg-gradient-to-br from-blue-500 to-rose-500 flex items-center justify-center">
          <Trophy className="w-4 h-4 text-white" />
        </div>
        <div>
          <div className="font-display text-lg font-bold leading-none">StadiumAI</div>
          <div className="text-[10px] tracking-[0.2em] uppercase text-zinc-500 mt-1">FIFA WC 2026</div>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto" aria-label="Primary">
        <div className="px-2 mb-2">
          <div className="text-[10px] tracking-[0.2em] uppercase text-zinc-500 mb-1.5">Switch console</div>
          <select
            data-testid="role-switcher"
            value={user?.role || "fan"}
            onChange={(e) => updateRole(e.target.value)}
            className="w-full bg-white/5 border border-white/10 rounded-md px-2 py-1.5 text-xs outline-none focus:border-blue-400"
          >
            <option value="fan" className="bg-[#12121A]">Fan</option>
            <option value="organizer" className="bg-[#12121A]">Organizer</option>
            <option value="volunteer" className="bg-[#12121A]">Volunteer</option>
            <option value="staff" className="bg-[#12121A]">Venue Staff</option>
          </select>
        </div>
        <div className="text-[10px] tracking-[0.2em] uppercase text-zinc-500 px-2 mb-2 pt-2">
          {user?.role} workspace
        </div>
        {items.map((it) => {
          const Icon = it.icon;
          const active = loc.pathname === it.to || (it.to !== "/app" && loc.pathname.startsWith(it.to));
          return (
            <NavLink onClick={onClose} key={it.to} to={it.to} data-testid={it.testid} end={it.to === "/app"}
              className={`group flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors ${
                active ? "bg-blue-500/15 text-white" : "text-zinc-400 hover:text-white hover:bg-white/5"
              }`}>
              <Icon className={`w-4 h-4 ${active ? "text-blue-400" : "text-zinc-500 group-hover:text-white"}`} />
              <span>{it.label}</span>
              {active && (
                <motion.span layoutId="pill" className="ml-auto w-1.5 h-1.5 rounded-full bg-blue-400" />
              )}
            </NavLink>
          );
        })}
      </nav>

      <div className="p-3 border-t border-white/5">
        <div className="glass rounded-md p-3 flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-emerald-400 flex items-center justify-center text-xs font-bold">
            {user?.name?.[0]?.toUpperCase() || "G"}
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-sm truncate">{user?.name}</div>
            <div className="text-[10px] uppercase tracking-widest text-zinc-500">{user?.role}</div>
          </div>
          <button onClick={signOut} data-testid="logout-btn" aria-label="Logout" className="text-zinc-400 hover:text-rose-400 ring-focus">
            <LogOut className="w-4 h-4" />
          </button>
        </div>
        <div className="mt-3 text-[10px] text-zinc-600 flex items-center gap-1.5 justify-center">
          <Building2 className="w-3 h-3" /> Powered by Google Gemini
        </div> 
      </div>
    </aside> {mobileOpen && (
      <div className="fixed inset-0 bg-black/50 z-40 md:hidden" onClick={onClose}/>)}
    
  </>);
}

import React from "react";
import { Bell, Globe2, Contrast, Menu, Search } from "lucide-react";
import { useA11y, LANGUAGES } from "@/context/AccessibilityContext";
import { useAuth } from "@/context/AuthContext";

export default function Topbar({ onOpenSidebar }) {
  const { user } = useAuth();
  const { highContrast, setHighContrast, language, setLanguage } = useA11y();

  return (
    <header className="h-14 border-b border-white/5 bg-[#08080f]/80 backdrop-blur-md sticky top-0 z-30 flex items-center gap-3 px-4">
      <button className="md:hidden text-zinc-400" onClick={onOpenSidebar} aria-label="Open menu" data-testid="mobile-menu-btn">
        <Menu className="w-5 h-5" />
      </button>
      <div className="flex items-center gap-2 text-xs text-zinc-400">
        <span className="live-dot inline-block w-1.5 h-1.5 rounded-full bg-emerald-400" />
        <span className="tracking-widest uppercase">Live · MetLife Stadium</span>
      </div>
      <div className="hidden md:flex flex-1 max-w-lg mx-4 items-center gap-2 rounded-md bg-white/5 px-3 py-1.5">
        <Search className="w-4 h-4 text-zinc-500" />
        <input
          data-testid="topbar-search"
          placeholder="Search seats, gates, food, incidents…"
          className="bg-transparent outline-none text-sm w-full placeholder:text-zinc-500"
        />
        <span className="hidden lg:inline text-[10px] px-1.5 py-0.5 bg-white/5 rounded border border-white/10 text-zinc-500">⌘K</span>
      </div>
      <div className="flex-1 md:hidden" />
      <div className="flex items-center gap-2 sm:gap-2 flex-shrink-0">
        <div className="hidden sm:flex items-center gap-1 rounded-md bg-white/5 px-2 py-1.5" data-testid="language-selector">
          <Globe2 className="w-4 h-4 text-zinc-400" />
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="bg-transparent outline-none text-xs text-zinc-200"
            aria-label="Language"
          >
            {LANGUAGES.map((l) => <option key={l.code} value={l.code} className="bg-[#12121A]">{l.label}</option>)}
          </select>
        </div>
        <button
          data-testid="contrast-toggle"
          onClick={() => setHighContrast(!highContrast)}
          aria-pressed={highContrast}
          aria-label="Toggle high contrast"
          className={`p-1.5 sm:p-2 rounded-md ${highContrast ? "bg-blue-500/20 text-blue-300" : "bg-white/5 text-zinc-400 hover:text-white"}`}
        >
          <Contrast className="w-4 h-4" />
        </button>
        <button
          data-testid="notifications-btn"
          className="p-1.5 sm:p-2 rounded-md bg-white/5 text-zinc-400 hover:text-white relative"
          aria-label="Notifications"
        >
          <Bell className="w-4 h-4" />
          <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-rose-500" />
        </button>
        <div className="hidden sm:flex items-center gap-2 pl-2 border-l border-white/10">
          <div className="text-right">
            <div className="text-xs">{user?.name}</div>
            <div className="text-[10px] uppercase tracking-widest text-zinc-500">{user?.role}</div>
          </div>
        </div>
      </div>
    </header>
  );
}

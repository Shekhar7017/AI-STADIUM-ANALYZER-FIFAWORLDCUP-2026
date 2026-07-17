import React from "react";
import { useAuth } from "@/context/AuthContext";
import { useFetch } from "@/hooks/useFetch";
import KpiCard from "@/components/cards/KpiCard";
import { Users, Bus, ShieldAlert, Leaf, Bot, Trophy } from "lucide-react";
import { LineChart, Line, ResponsiveContainer, XAxis, YAxis, CartesianGrid, Tooltip, Area, AreaChart } from "recharts";

function SectionTitle({ eyebrow, title, sub }) {
  return (
    <div className="mb-4">
      <div className="text-[10px] tracking-[0.3em] uppercase text-blue-400">{eyebrow}</div>
      <div className="font-display text-2xl md:text-3xl font-semibold">{title}</div>
      {sub && <div className="text-sm text-zinc-500 mt-1">{sub}</div>}
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const { data: kpis } = useFetch("/dashboard/kpis?role=" + (user?.role || "fan"), [user?.role], 8000);
  const { data: series } = useFetch("/dashboard/attendance-series", [], 30000);
  const { data: activity } = useFetch("/dashboard/activity", [], 15000);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <SectionTitle
            eyebrow={`${user?.role} console`}
            title={`Welcome back, ${user?.name}`}
            sub="Live operational picture across venues"
          />
        </div>
        <div className="glass rounded-md px-4 py-2 text-sm flex items-center gap-2 border border-white/5">
          <Trophy className="w-4 h-4 text-amber-300" />
          <span className="text-zinc-300">{kpis?.live_match?.home} vs {kpis?.live_match?.away}</span>
          <span className="font-mono-num text-white">{kpis?.live_match?.score}</span>
          <span className="text-zinc-500">· {kpis?.live_match?.minute}&apos;</span>
          <span className="text-[10px] uppercase tracking-widest text-rose-300 ml-2">{kpis?.live_match?.stage}</span>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3">
        <KpiCard testid="kpi-attendance" label="Attendance" value={kpis?.attendance?.value?.toLocaleString?.() || "—"} unit={`/ ${kpis?.attendance?.capacity?.toLocaleString?.() || "0"}`} hint={`${kpis?.attendance?.pct || 0}% capacity`} icon={Users} tone="blue" />
        <KpiCard testid="kpi-transport" label="Transport On-Time" value={kpis?.transport_ontime?.value || "—"} unit="%" hint="All modes" icon={Bus} tone="emerald" />
        <KpiCard testid="kpi-alerts" label="Active Alerts" value={kpis?.active_alerts?.value ?? "—"} hint="Requires attention" icon={ShieldAlert} tone="rose" />
        <KpiCard testid="kpi-carbon" label="Carbon Score" value={kpis?.carbon_score?.value ?? "—"} unit="/100" hint="Green range" icon={Leaf} tone="emerald" />
        <KpiCard testid="kpi-ai" label="AI Status" value={kpis?.ai_status?.value || "—"} hint={`${kpis?.ai_status?.calls_today || 0} calls · ${kpis?.ai_status?.avg_latency_ms || 0}ms`} icon={Bot} tone="violet" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-8 glass rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <div>
              <div className="text-[10px] uppercase tracking-widest text-zinc-500">Attendance flow</div>
              <div className="font-display text-lg">Last 12 hours</div>
            </div>
            <div className="text-xs text-zinc-500">Peak · <span className="text-white font-mono-num">78,420</span></div>
          </div>
          <div className="h-64">
            <ResponsiveContainer>
              <AreaChart data={series?.series || []}>
                <defs>
                  <linearGradient id="ag" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="0%" stopColor="#3B82F6" stopOpacity={0.4} />
                    <stop offset="100%" stopColor="#3B82F6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#272733" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="time" stroke="#71717a" fontSize={11} />
                <YAxis stroke="#71717a" fontSize={11} />
                <Tooltip contentStyle={{ background: "#0e0e18", border: "1px solid #272733", fontSize: 12 }} />
                <Area type="monotone" dataKey="value" stroke="#3B82F6" strokeWidth={2} fill="url(#ag)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-4 glass rounded-lg p-4">
          <div className="text-[10px] uppercase tracking-widest text-zinc-500 mb-3">Activity feed</div>
          <div className="space-y-2 max-h-72 overflow-auto pr-1" data-testid="activity-feed">
            {(activity?.items || []).map((a) => (
              <div key={a.id} className="flex items-start gap-3 rounded-md bg-white/[0.03] border border-white/5 px-3 py-2">
                <span className={`mt-1 w-1.5 h-1.5 rounded-full ${
                  a.level === "warning" ? "bg-amber-400" : a.level === "success" ? "bg-emerald-400" : "bg-blue-400"
                }`} />
                <div className="text-sm">
                  <div className="text-zinc-200"><b className="text-white">{a.actor}</b> {a.action}</div>
                  <div className="text-[11px] text-zinc-500">{new Date(a.time).toLocaleTimeString()}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-12 glass rounded-lg p-4">
          <div className="text-[10px] uppercase tracking-widest text-zinc-500">AI Recommendations · Gemini</div>
          <div className="mt-2 grid md:grid-cols-3 gap-3">
            {[
              { t: "Reroute Gate B → Gate D", d: "Predicted surge in 8 min. Divert ~400 fans via West Concourse.", tone: "rose" },
              { t: "Add shuttle to Metro Line 4", d: "Occupancy 92% next 15 min. Add 2 buses to reduce wait 6→2 min.", tone: "blue" },
              { t: "Cut concourse lighting 12%", d: "Save 480 kWh over next 3h without impacting fan experience.", tone: "emerald" },
            ].map((r) => (
              <div key={r.t} className="rounded-md border border-white/10 p-3 bg-white/[0.03]">
                <div className={`text-xs uppercase tracking-widest ${r.tone === "rose" ? "text-rose-300" : r.tone === "blue" ? "text-blue-300" : "text-emerald-300"}`}>Recommendation</div>
                <div className="font-display font-semibold mt-1">{r.t}</div>
                <div className="text-sm text-zinc-400 mt-1">{r.d}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

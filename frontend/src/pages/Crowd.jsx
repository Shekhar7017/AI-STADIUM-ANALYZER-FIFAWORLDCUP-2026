import React, { useMemo } from "react";
import CrowdHeatmap from "@/components/maps/CrowdHeatmap";
import { useFetch } from "@/hooks/useFetch";
import { LineChart, Line, ResponsiveContainer, XAxis, YAxis, CartesianGrid, Tooltip } from "recharts";

export default function Crowd() {
  const { data } = useFetch("/crowd/heatmap", [], 8000);
  const { data: forecast } = useFetch("/crowd/forecast", [], 30000);
  const chartData = useMemo(
    () => (forecast?.forecast || []).map((s) => ({ time: s.time, density: Math.round(s.density * 100) })),
    [forecast]
  );
  const riskZones = useMemo(
    () => (data?.zones || []).filter((z) => z.risk !== "low"),
    [data]
  );

  return (
    <div className="space-y-4">
      <div>
        <div className="text-[10px] tracking-[0.3em] uppercase text-rose-400">Crowd Intelligence</div>
        <div className="font-display text-2xl md:text-3xl font-semibold">Live density & 30-min AI forecast</div>
      </div>

      <div className="grid lg:grid-cols-12 gap-4">
        <div className="lg:col-span-8">
          <CrowdHeatmap zones={data?.zones || []} />
        </div>
        <div className="lg:col-span-4 space-y-3">
          <div className="glass rounded-lg p-4">
            <div className="text-[10px] uppercase tracking-widest text-zinc-500 mb-2">Risk zones</div>
            <div className="space-y-2 max-h-72 overflow-auto pr-1" data-testid="risk-zones">
              {riskZones.map((z) => (
                <div key={z.id} className="flex items-center justify-between text-xs rounded-md border border-white/5 bg-white/[0.03] px-3 py-2">
                  <div>{z.name} <span className="text-zinc-500">· {Math.round(z.density * 100)}%</span></div>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] uppercase tracking-widest ${z.risk === "high" ? "bg-rose-500/20 text-rose-300" : "bg-amber-500/20 text-amber-300"}`}>{z.risk}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="glass rounded-lg p-4">
            <div className="text-[10px] uppercase tracking-widest text-zinc-500 mb-2">AI Prediction</div>
            <div className="text-sm text-zinc-200">Surge expected at <b>East Concourse</b> in ~8 min. Dispatch 6 volunteers to reroute traffic to West Concourse.</div>
          </div>
        </div>

        <div className="lg:col-span-12 glass rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <div>
              <div className="text-[10px] uppercase tracking-widest text-zinc-500">Density forecast</div>
              <div className="font-display text-lg">Next 30 minutes</div>
            </div>
            <div className="text-xs text-zinc-500">Overall bowl density (%)</div>
          </div>
          <div className="h-56">
            <ResponsiveContainer>
              <LineChart data={chartData}>
                <CartesianGrid stroke="#272733" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="time" stroke="#71717a" fontSize={11} />
                <YAxis stroke="#71717a" fontSize={11} domain={[0, 100]} />
                <Tooltip contentStyle={{ background: "#0e0e18", border: "1px solid #272733", fontSize: 12 }} />
                <Line type="monotone" dataKey="density" stroke="#F43F5E" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}

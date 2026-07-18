import React from "react";
import { useFetch } from "@/hooks/useFetch";
import { Leaf, Zap, Droplet, Sun, Recycle } from "lucide-react";
import { BarChart, Bar, ResponsiveContainer, XAxis, YAxis, CartesianGrid, Tooltip } from "recharts";

function Stat({ icon: I, label, value, unit, tone = "emerald" }) {
  const t = {
    emerald: "text-emerald-300 bg-emerald-500/10 border-emerald-500/20",
    blue: "text-blue-300 bg-blue-500/10 border-blue-500/20",
    amber: "text-amber-300 bg-amber-500/10 border-amber-500/20",
    violet: "text-violet-300 bg-violet-500/10 border-violet-500/20",
  }[tone];
  return (
    <div className="glass rounded-lg p-4 border border-white/5">
      <div className="flex items-center justify-between">
        <div className="text-[10px] uppercase tracking-widest text-zinc-500">{label}</div>
        <div className={`w-7 h-7 rounded-md border flex items-center justify-center ${t}`}><I className="w-3.5 h-3.5" /></div>
      </div>
      <div className="mt-3 font-mono-num text-3xl">{value}<span className="text-xs text-zinc-500 ml-1">{unit}</span></div>
    </div>
  );
}

export default function Sustainability() {
  const { data } = useFetch("/sustainability/metrics", [], 30000);
  const solarPct = data ? Math.round((data.solar_kwh / data.energy_kwh) * 100) : 0;

  return (
    <div className="space-y-4">
      <div>
        <div className="text-[10px] tracking-[0.3em] uppercase text-emerald-400">Sustainability</div>
        <div className="font-display text-2xl md:text-3xl font-semibold">Carbon, energy, water & waste</div>
      </div>
      <div className="grid md:grid-cols-2 xl:grid-cols-5 gap-3">
        <Stat icon={Leaf} label="Carbon Today" value={(data?.carbon_kg_today || 0).toLocaleString()} unit="kg CO₂e" tone="emerald" />
        <Stat icon={Zap} label="Energy Used" value={(data?.energy_kwh || 0).toLocaleString()} unit="kWh" tone="amber" />
        <Stat icon={Sun} label="Solar Generated" value={(data?.solar_kwh || 0).toLocaleString()} unit={`kWh · ${solarPct}%`} tone="amber" />
        <Stat icon={Droplet} label="Water" value={(data?.water_liters || 0).toLocaleString()} unit="L" tone="blue" />
        <Stat icon={Recycle} label="Recycled" value={data?.waste_recycled_pct ?? 0} unit="%" tone="violet" />
      </div>

      <div className="grid lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 glass rounded-lg p-4">
          <div className="text-[10px] uppercase tracking-widest text-zinc-500">Carbon breakdown by category</div>
          <div className="h-64 mt-3">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.breakdown || []}>
                <CartesianGrid stroke="#272733" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" stroke="#71717a" fontSize={11} />
                <YAxis stroke="#71717a" fontSize={11} />
                <Tooltip contentStyle={{ background: "#0e0e18", border: "1px solid #272733", fontSize: 12 }} />
                <Bar dataKey="value" fill="#10B981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="lg:col-span-5 glass rounded-lg p-4">
          <div className="text-[10px] uppercase tracking-widest text-zinc-500 mb-2">AI Recommendations</div>
          <ul className="space-y-3 text-sm">
            <li className="rounded-md border border-white/10 p-3 bg-white/[0.03]">
              <div className="text-emerald-300 text-xs uppercase tracking-widest">Save 480 kWh</div>
              <div>Dim concourse lighting by 12% during the second half — no fan impact detected.</div>
            </li>
            <li className="rounded-md border border-white/10 p-3 bg-white/[0.03]">
              <div className="text-emerald-300 text-xs uppercase tracking-widest">Reduce 1.2 t CO₂e</div>
              <div>Announce Metro Line 4 as primary exit — 22% fewer rideshares expected.</div>
            </li>
            <li className="rounded-md border border-white/10 p-3 bg-white/[0.03]">
              <div className="text-emerald-300 text-xs uppercase tracking-widest">+8% recycling</div>
              <div>Deploy 4 additional recycling stations near Food Court North.</div>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}

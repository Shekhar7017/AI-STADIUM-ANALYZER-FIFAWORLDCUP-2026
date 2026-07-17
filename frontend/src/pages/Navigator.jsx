import React, { useState } from "react";
import StadiumSVG from "@/components/maps/StadiumSVG";
import { useFetch } from "@/hooks/useFetch";
import { Accessibility, Navigation, MapPin } from "lucide-react";

const POIS = [
  { id: "gate-a", name: "Gate A - North" },
  { id: "gate-b", name: "Gate B - East" },
  { id: "gate-c", name: "Gate C - South" },
  { id: "gate-d", name: "Gate D - West" },
  { id: "food-1", name: "Food Court North" },
  { id: "food-2", name: "Food Court South" },
  { id: "med-1", name: "Medical Station N" },
  { id: "med-2", name: "Medical Station S" },
  { id: "wc-1", name: "Restroom (Upper E)" },
  { id: "wc-2", name: "Restroom (Lower W)" },
];

export default function Navigator() {
  const [selected, setSelected] = useState("food-1");
  const [wheelchair, setWheelchair] = useState(false);
  const { data } = useFetch("/crowd/heatmap", [], 15000);

  const target = POIS.find((p) => p.id === selected);

  return (
    <div className="space-y-4">
      <div>
        <div className="text-[10px] tracking-[0.3em] uppercase text-blue-400">Stadium Navigator</div>
        <div className="font-display text-2xl md:text-3xl font-semibold">Find your way around MetLife Stadium</div>
        <div className="text-sm text-zinc-500">Click any point of interest. Path avoids crowded zones.</div>
      </div>

      <div className="grid lg:grid-cols-12 gap-4">
        <div className="lg:col-span-8">
          <StadiumSVG zonesData={data?.zones || []} onZoneSelect={setSelected} wheelchair={wheelchair} selectedId={selected} />
        </div>
        <div className="lg:col-span-4 space-y-3">
          <div className="glass rounded-lg p-4">
            <div className="text-[10px] uppercase tracking-widest text-zinc-500 mb-2">Destination</div>
            <select value={selected} onChange={(e) => setSelected(e.target.value)} data-testid="poi-selector"
              className="w-full bg-white/5 border border-white/10 rounded-md px-3 py-2 outline-none focus:border-blue-400 text-sm">
              {POIS.map((p) => <option key={p.id} value={p.id} className="bg-[#12121A]">{p.name}</option>)}
            </select>

            <label className="mt-4 flex items-center gap-2 text-sm">
              <input type="checkbox" checked={wheelchair} onChange={(e) => setWheelchair(e.target.checked)} data-testid="wheelchair-toggle" />
              <Accessibility className="w-4 h-4 text-emerald-400" /> Wheelchair-friendly route
            </label>
          </div>

          <div className="glass rounded-lg p-4">
            <div className="text-[10px] uppercase tracking-widest text-zinc-500 mb-2">AI Route Guidance</div>
            <div className="text-sm text-zinc-200 flex items-start gap-2">
              <Navigation className="w-4 h-4 text-blue-400 mt-0.5" />
              <div>
                Head to <b>{target?.name}</b>. Avoid <span className="text-rose-300">East Concourse</span> — high density.
                {wheelchair && <> Use <span className="text-emerald-300">Elevator E2</span> for step-free access.</>} ETA ~ 4 min.
              </div>
            </div>
          </div>

          <div className="glass rounded-lg p-4">
            <div className="text-[10px] uppercase tracking-widest text-zinc-500 mb-2">Live zone status</div>
            <div className="space-y-1.5 max-h-56 overflow-auto pr-1">
              {(data?.zones || []).slice(0, 10).map((z) => (
                <div key={z.id} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2"><MapPin className="w-3 h-3 text-zinc-500" /> {z.name}</div>
                  <div className={`px-2 py-0.5 rounded-full text-[10px] uppercase tracking-widest ${
                    z.risk === "high" ? "bg-rose-500/20 text-rose-300" : z.risk === "medium" ? "bg-amber-500/20 text-amber-300" : "bg-emerald-500/20 text-emerald-300"
                  }`}>{z.risk}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

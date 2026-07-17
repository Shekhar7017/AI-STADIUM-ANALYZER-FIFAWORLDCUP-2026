import React, { useState } from "react";
import { useFetch } from "@/hooks/useFetch";
import { Bus, Train, Car, Footprints, ParkingCircle, Users, MapPin } from "lucide-react";
import TransportMap from "@/components/maps/TransportMap";

const ICONS = { Metro: Train, Bus: Bus, Parking: ParkingCircle, Rideshare: Car, Walking: Footprints };

export default function Transport() {
  const { data } = useFetch("/transport/options", [], 10000);
  const { data: hubsData } = useFetch("/transport/hubs", [], 60000);
  const [selectedHubId, setSelectedHubId] = useState(null);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="text-[10px] tracking-[0.3em] uppercase text-blue-400">Transportation Intelligence</div>
          <div className="font-display text-2xl md:text-3xl font-semibold">Getting to &amp; from MetLife Stadium</div>
          <div className="text-sm text-zinc-500">Live Google Maps view of transit hubs — click a marker to route.</div>
        </div>
        {selectedHubId && (
          <button onClick={() => setSelectedHubId(null)} data-testid="clear-route"
            className="text-xs px-3 py-1.5 rounded-md bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-300">
            Clear route
          </button>
        )}
      </div>

      <TransportMap
        stadium={hubsData?.stadium}
        hubs={hubsData?.hubs || []}
        selectedId={selectedHubId}
        onSelect={setSelectedHubId}
      />

      {/* Hub quick-select strip */}
      {hubsData?.hubs && (
        <div className="glass rounded-lg p-3 overflow-x-auto">
          <div className="text-[10px] uppercase tracking-widest text-zinc-500 mb-2 flex items-center gap-1.5">
            <MapPin className="w-3 h-3" /> Transit hubs · click to draw route
          </div>
          <div className="flex gap-2">
            {hubsData.hubs.map((h) => (
              <button key={h.id} onClick={() => setSelectedHubId(h.id)} data-testid={`hub-chip-${h.id}`}
                className={`shrink-0 text-xs px-3 py-1.5 rounded-full border transition ${
                  selectedHubId === h.id ? "bg-blue-500/20 border-blue-400/50 text-white" : "bg-white/5 border-white/10 text-zinc-300 hover:border-white/25"
                }`}>
                {h.name} · {h.eta_min}m
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-3" data-testid="transport-grid">
        {(data?.options || []).map((o) => {
          const I = ICONS[o.mode] || Bus;
          const cap = o.capacity_pct;
          const capColor = cap > 90 ? "text-rose-400" : cap > 70 ? "text-amber-400" : "text-emerald-400";
          return (
            <div key={`${o.mode}-${o.line}`} className="glass rounded-lg p-4 border border-white/5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-md bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
                  <I className="w-5 h-5 text-blue-300" />
                </div>
                <div>
                  <div className="font-display font-semibold">{o.mode}</div>
                  <div className="text-xs text-zinc-400">{o.line}</div>
                </div>
                <div className={`ml-auto text-xs uppercase tracking-widest px-2 py-0.5 rounded-full ${
                  o.status === "on-time" ? "bg-emerald-500/15 text-emerald-300" :
                  o.status === "delayed" ? "bg-amber-500/15 text-amber-300" : "bg-rose-500/15 text-rose-300"
                }`}>{o.status}</div>
              </div>
              <div className="mt-4 flex items-center justify-between">
                <div>
                  <div className="text-[10px] uppercase tracking-widest text-zinc-500">ETA</div>
                  <div className="font-mono-num text-2xl">{o.eta_min}m</div>
                </div>
                <div className="text-right">
                  <div className="text-[10px] uppercase tracking-widest text-zinc-500 flex items-center gap-1 justify-end"><Users className="w-3 h-3" /> Capacity</div>
                  <div className={`font-mono-num text-2xl ${capColor}`}>{cap}%</div>
                </div>
              </div>
              <div className="mt-3 h-1.5 rounded-full bg-white/5 overflow-hidden">
                <div className={`h-full ${cap > 90 ? "bg-rose-400" : cap > 70 ? "bg-amber-400" : "bg-emerald-400"}`} style={{ width: `${cap}%` }} />
              </div>
            </div>
          );
        })}
      </div>

      <div className="glass rounded-lg p-4">
        <div className="text-[10px] uppercase tracking-widest text-zinc-500 mb-2">AI Recommendation</div>
        <div className="text-sm text-zinc-200">To avoid post-match congestion, take <b>Metro Line 4</b> from Gate A within the next 20 minutes. Add-on shuttle B ETA improved to 6 min.</div>
      </div>
    </div>
  );
}

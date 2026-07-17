import React, { useMemo, useState, useEffect } from "react";
import { APIProvider, Map, AdvancedMarker, InfoWindow, useMap, Pin } from "@vis.gl/react-google-maps";
import { Trophy, Train, Bus, ParkingCircle, Car, Plane } from "lucide-react";

const API_KEY = process.env.REACT_APP_GOOGLE_MAPS_API_KEY;
const MAP_ID = process.env.REACT_APP_GOOGLE_MAPS_ID || "stadiumai_dark";

const MODE_COLOR = {
  Metro: "#60A5FA",
  Bus: "#F59E0B",
  Parking: "#A78BFA",
  Rideshare: "#34D399",
  Walking: "#F87171",
};

// Dark-themed styles used for legacy (non-mapId) rendering. When mapId is provided,
// styling must be configured in Cloud Console; this array is a graceful fallback.
const DARK_STYLES = [
  { elementType: "geometry", stylers: [{ color: "#0e0e18" }] },
  { elementType: "labels.text.fill", stylers: [{ color: "#8b8ba0" }] },
  { elementType: "labels.text.stroke", stylers: [{ color: "#0e0e18" }] },
  { featureType: "water", elementType: "geometry", stylers: [{ color: "#0a1a2b" }] },
  { featureType: "road", elementType: "geometry", stylers: [{ color: "#1a1a26" }] },
  { featureType: "road.highway", elementType: "geometry", stylers: [{ color: "#252533" }] },
  { featureType: "poi", stylers: [{ visibility: "off" }] },
  { featureType: "transit", elementType: "labels.text.fill", stylers: [{ color: "#9ca3af" }] },
  { featureType: "administrative", elementType: "geometry.stroke", stylers: [{ color: "#272733" }] },
];

function RouteLine({ from, to }) {
  const map = useMap();
  const [poly, setPoly] = useState(null);

  useEffect(() => {
    if (!map || !window.google || !from || !to) return;
    const p = new window.google.maps.Polyline({
      path: [from, to],
      geodesic: true,
      strokeColor: "#3B82F6",
      strokeOpacity: 0.9,
      strokeWeight: 3,
      icons: [{
        icon: { path: "M 0,-1 0,1", strokeOpacity: 1, scale: 3 },
        offset: "0",
        repeat: "12px",
      }],
    });
    p.setMap(map);
    setPoly(p);
    // Fit the map to include both points
    const bounds = new window.google.maps.LatLngBounds();
    bounds.extend(from); bounds.extend(to);
    map.fitBounds(bounds, 80);
    return () => p.setMap(null);
  }, [map, from, to]);

  return null;
}

function ModeIcon({ mode, className = "w-3.5 h-3.5" }) {
  const I = { Metro: Train, Bus: Bus, Parking: ParkingCircle, Rideshare: Car, Airport: Plane }[mode] || Bus;
  return <I className={className} />;
}

export default function TransportMap({ stadium, hubs, selectedId, onSelect }) {
  const [openId, setOpenId] = useState(null);
  const selected = useMemo(() => hubs.find((h) => h.id === selectedId), [hubs, selectedId]);

  if (!API_KEY) {
    return (
      <div className="w-full aspect-[16/10] rounded-lg border border-white/10 flex items-center justify-center bg-[#08080f]">
        <div className="text-sm text-zinc-400">
          Google Maps unavailable — add <code className="text-blue-300">REACT_APP_GOOGLE_MAPS_API_KEY</code> to enable.
        </div>
      </div>
    );
  }

  if (!stadium) {
    return <div className="w-full aspect-[16/10] rounded-lg border border-white/10 bg-[#08080f] animate-pulse" />;
  }

  return (
    <div className="relative w-full aspect-[16/10] rounded-lg overflow-hidden border border-white/10" data-testid="transport-google-map">
      <APIProvider apiKey={API_KEY}>
        <Map
          defaultCenter={stadium}
          defaultZoom={13}
          mapId={MAP_ID}
          styles={DARK_STYLES}
          disableDefaultUI={true}
          zoomControl={true}
          gestureHandling="greedy"
          colorScheme="DARK"
        >
          {/* Stadium marker */}
          <AdvancedMarker position={stadium} title="MetLife Stadium">
            <div className="relative flex items-center justify-center">
              <div className="absolute inset-0 rounded-full bg-rose-500/30 blur-md scale-150" />
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-rose-500 border-2 border-white flex items-center justify-center shadow-lg z-10">
                <Trophy className="w-4 h-4 text-white" />
              </div>
            </div>
          </AdvancedMarker>

          {/* Transit hub markers */}
          {hubs.map((h) => (
            <AdvancedMarker
              key={h.id}
              position={{ lat: h.lat, lng: h.lng }}
              onClick={() => { setOpenId(h.id); onSelect?.(h.id); }}
              title={h.name}
            >
              <div className="relative flex items-center justify-center">
                <div className="absolute inset-0 rounded-full opacity-40 blur-md" style={{ background: MODE_COLOR[h.mode] || "#60A5FA" }} />
                <div
                  className="w-7 h-7 rounded-full border-2 border-white flex items-center justify-center text-white shadow"
                  style={{ background: MODE_COLOR[h.mode] || "#60A5FA" }}
                >
                  <ModeIcon mode={h.mode} />
                </div>
              </div>
            </AdvancedMarker>
          ))}

          {/* InfoWindow for open marker */}
          {openId && (() => {
            const h = hubs.find((x) => x.id === openId);
            if (!h) return null;
            return (
              <InfoWindow position={{ lat: h.lat, lng: h.lng }} onCloseClick={() => setOpenId(null)}>
                <div className="text-black min-w-[180px]">
                  <div className="font-semibold text-sm flex items-center gap-1.5">
                    <ModeIcon mode={h.mode} className="w-3.5 h-3.5" /> {h.name}
                  </div>
                  <div className="text-xs text-zinc-700 mt-0.5">{h.line}</div>
                  <div className="mt-2 flex items-center gap-3 text-xs">
                    <div><b className="font-mono">{h.eta_min}m</b> ETA</div>
                    <div><b className="font-mono">{h.capacity_pct}%</b> capacity</div>
                  </div>
                </div>
              </InfoWindow>
            );
          })()}

          {/* Route from selected hub to stadium */}
          {selected && <RouteLine from={{ lat: selected.lat, lng: selected.lng }} to={stadium} />}
        </Map>
      </APIProvider>

      {/* Overlay legend */}
      <div className="absolute bottom-3 left-3 flex flex-wrap items-center gap-2 text-[11px] text-zinc-100 bg-black/60 backdrop-blur rounded-md px-2.5 py-1.5">
        <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full" style={{ background: "#F43F5E" }} /> Stadium</span>
        {Object.entries(MODE_COLOR).slice(0, 4).map(([k, v]) => (
          <span key={k} className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full" style={{ background: v }} /> {k}</span>
        ))}
      </div>
    </div>
  );
}

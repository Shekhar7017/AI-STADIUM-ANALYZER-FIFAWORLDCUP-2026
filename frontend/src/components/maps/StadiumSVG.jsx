import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";

// Interactive SVG stadium (top-down). Highlights zones + shortest path.
const RING_ZONES = [
  { id: "gate-a", label: "Gate A", cx: 400, cy: 60, kind: "gate" },
  { id: "gate-b", label: "Gate B", cx: 700, cy: 260, kind: "gate" },
  { id: "gate-c", label: "Gate C", cx: 400, cy: 460, kind: "gate" },
  { id: "gate-d", label: "Gate D", cx: 100, cy: 260, kind: "gate" },
  { id: "food-1", label: "Food N", cx: 300, cy: 140, kind: "food" },
  { id: "food-2", label: "Food S", cx: 500, cy: 380, kind: "food" },
  { id: "med-1", label: "Medical N", cx: 500, cy: 140, kind: "med" },
  { id: "med-2", label: "Medical S", cx: 300, cy: 380, kind: "med" },
  { id: "wc-1", label: "Restroom", cx: 620, cy: 160, kind: "wc" },
  { id: "wc-2", label: "Restroom", cx: 180, cy: 360, kind: "wc" },
];

const KIND_COLORS = {
  gate: "#3B82F6", food: "#F59E0B", med: "#F43F5E", wc: "#10B981",
};

export default function StadiumSVG({ zonesData = [], onZoneSelect, wheelchair = false, selectedId = null }) {
  const [hover, setHover] = useState(null);
  const densityMap = useMemo(() => {
    const m = {};
    zonesData.forEach((z) => { m[z.id] = z; });
    return m;
  }, [zonesData]);

  const start = { x: 400, y: 60 };
  const target = RING_ZONES.find((z) => z.id === selectedId);
  const path = target ? `M${start.x},${start.y} Q400,${wheelchair ? 300 : 260} ${target.cx},${target.cy}` : null;

  const zoneFill = (z) => {
    const d = densityMap[z.id === "food-1" ? "food-court-1" : z.id];
    if (!d) return "rgba(255,255,255,0.06)";
    if (d.risk === "high") return "rgba(244,63,94,0.35)";
    if (d.risk === "medium") return "rgba(245,158,11,0.28)";
    return "rgba(16,185,129,0.22)";
  };

  return (
    <div className="relative w-full aspect-[8/5] rounded-lg overflow-hidden border border-white/10 bg-[#08080f]" data-testid="stadium-svg">
      <svg viewBox="0 0 800 500" className="w-full h-full">
        <defs>
          <radialGradient id="pitchGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#0e3d1a" />
            <stop offset="100%" stopColor="#0a2410" />
          </radialGradient>
          <pattern id="grass" width="20" height="20" patternUnits="userSpaceOnUse">
            <rect width="20" height="20" fill="url(#pitchGrad)" />
            <rect x="0" width="10" height="20" fill="#0d3618" opacity="0.5" />
          </pattern>
        </defs>

        {/* Outer bowl */}
        <ellipse cx="400" cy="260" rx="360" ry="220" fill="#0B0B14" stroke="#272733" strokeWidth="1" />
        <ellipse cx="400" cy="260" rx="320" ry="190" fill="#0e0e18" stroke="#272733" strokeWidth="1" />
        <ellipse cx="400" cy="260" rx="270" ry="160" fill="#12121A" stroke="#272733" strokeWidth="1" />

        {/* Zone density arcs (heat) */}
        {RING_ZONES.map((z, i) => (
          <circle key={`heat-${z.id}`} cx={z.cx} cy={z.cy} r="52" fill={zoneFill(z)} />
        ))}

        {/* Pitch */}
        <rect x="270" y="180" width="260" height="160" rx="6" fill="url(#grass)" stroke="#1f5c33" />
        <line x1="400" y1="180" x2="400" y2="340" stroke="#ffffff44" />
        <circle cx="400" cy="260" r="26" fill="none" stroke="#ffffff44" />
        <rect x="270" y="220" width="30" height="80" fill="none" stroke="#ffffff44" />
        <rect x="500" y="220" width="30" height="80" fill="none" stroke="#ffffff44" />

        {/* Path route */}
        {path && (
          <motion.path
            d={path}
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.9 }}
            fill="none"
            stroke={wheelchair ? "#10B981" : "#3B82F6"}
            strokeWidth="3"
            strokeDasharray="6 6"
          />
        )}

        {/* Zones */}
        {RING_ZONES.map((z) => (
          <g key={z.id} onMouseEnter={() => setHover(z.id)} onMouseLeave={() => setHover(null)}
             onClick={() => onZoneSelect?.(z.id)} className="cursor-pointer" data-testid={`zone-${z.id}`}>
            <circle cx={z.cx} cy={z.cy} r={selectedId === z.id ? 18 : 14}
              fill={KIND_COLORS[z.kind]} fillOpacity={hover === z.id || selectedId === z.id ? 0.9 : 0.55}
              stroke="#ffffff" strokeOpacity="0.3" strokeWidth={selectedId === z.id ? 2 : 1} />
            <text x={z.cx} y={z.cy - 22} textAnchor="middle" fontSize="10" fill="#ffffffcc" fontFamily="Manrope">
              {z.label}
            </text>
          </g>
        ))}

        {/* You are here */}
        <g>
          <circle cx="400" cy="60" r="6" fill="#3B82F6" />
          <circle cx="400" cy="60" r="10" fill="none" stroke="#3B82F6" strokeOpacity="0.5" className="live-dot" />
          <text x="400" y="42" textAnchor="middle" fontSize="10" fill="#3B82F6">YOU ARE HERE</text>
        </g>
      </svg>
    </div>
  );
}

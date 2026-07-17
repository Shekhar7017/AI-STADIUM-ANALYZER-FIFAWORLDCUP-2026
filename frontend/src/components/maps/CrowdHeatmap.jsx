import React, { useEffect, useRef } from "react";

// Canvas-based crowd heatmap overlaid on a schematic ellipse
export default function CrowdHeatmap({ zones = [] }) {
  const ref = useRef(null);

  useEffect(() => {
    const cvs = ref.current; if (!cvs) return;
    const ctx = cvs.getContext("2d");
    const w = cvs.width = cvs.clientWidth * window.devicePixelRatio;
    const h = cvs.height = cvs.clientHeight * window.devicePixelRatio;
    ctx.scale(1, 1);
    ctx.clearRect(0, 0, w, h);

    // background
    ctx.fillStyle = "#08080f"; ctx.fillRect(0, 0, w, h);

    // outer bowl ellipse
    ctx.strokeStyle = "#272733"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(w/2, h/2, w*0.42, h*0.35, 0, 0, Math.PI*2); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(w/2, h/2, w*0.34, h*0.28, 0, 0, Math.PI*2); ctx.stroke();

    // pitch
    ctx.fillStyle = "#0e3d1a";
    ctx.fillRect(w*0.35, h*0.38, w*0.30, h*0.24);
    ctx.strokeStyle = "#ffffff33"; ctx.strokeRect(w*0.35, h*0.38, w*0.30, h*0.24);

    // radial heat blobs per zone (fixed positions around ellipse)
    const positions = [
      { x: 0.5, y: 0.12, id: "gate-a" },
      { x: 0.86, y: 0.5, id: "gate-b" },
      { x: 0.5, y: 0.88, id: "gate-c" },
      { x: 0.14, y: 0.5, id: "gate-d" },
      { x: 0.34, y: 0.22, id: "concourse-n" },
      { x: 0.78, y: 0.32, id: "concourse-e" },
      { x: 0.66, y: 0.78, id: "concourse-s" },
      { x: 0.22, y: 0.72, id: "concourse-w" },
      { x: 0.5, y: 0.5, id: "field-lower" },
      { x: 0.62, y: 0.20, id: "food-court-1" },
      { x: 0.24, y: 0.30, id: "medical-1" },
    ];

    const byId = Object.fromEntries(zones.map((z) => [z.id, z]));

    for (const p of positions) {
      const z = byId[p.id]; if (!z) continue;
      const cx = p.x * w, cy = p.y * h;
      const r = 60 * window.devicePixelRatio + z.density * 90 * window.devicePixelRatio;
      const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
      const color = z.risk === "high" ? "244,63,94" : z.risk === "medium" ? "245,158,11" : "16,185,129";
      grad.addColorStop(0, `rgba(${color},${0.55})`);
      grad.addColorStop(1, `rgba(${color},0)`);
      ctx.fillStyle = grad;
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI*2); ctx.fill();
    }

    // labels
    ctx.fillStyle = "#ffffffcc"; ctx.font = `${11*window.devicePixelRatio}px Manrope`;
    for (const p of positions) {
      const z = byId[p.id]; if (!z) continue;
      const cx = p.x * w, cy = p.y * h;
      ctx.fillText(z.name, cx - 34*window.devicePixelRatio, cy - 22*window.devicePixelRatio);
    }
  }, [zones]);

  return (
    <div className="relative w-full aspect-[16/9] rounded-lg overflow-hidden border border-white/10" data-testid="crowd-heatmap-canvas">
      <canvas ref={ref} className="w-full h-full block" />
      <div className="absolute bottom-3 left-3 flex items-center gap-3 text-xs text-zinc-300">
        <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-emerald-400" /> Low</span>
        <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-amber-400" /> Medium</span>
        <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-rose-500" /> High</span>
      </div>
    </div>
  );
}

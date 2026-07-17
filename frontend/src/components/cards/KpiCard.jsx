import React from "react";
import { motion } from "framer-motion";

export default function KpiCard({ label, value, unit, hint, icon: Icon, tone = "blue", testid }) {
  const tones = {
    blue: "text-blue-300 bg-blue-500/10 border-blue-500/20",
    rose: "text-rose-300 bg-rose-500/10 border-rose-500/20",
    emerald: "text-emerald-300 bg-emerald-500/10 border-emerald-500/20",
    amber: "text-amber-300 bg-amber-500/10 border-amber-500/20",
    violet: "text-violet-300 bg-violet-500/10 border-violet-500/20",
  };
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      data-testid={testid}
      className="glass rounded-lg p-4 border border-white/5 hover:border-white/10 transition-colors"
    >
      <div className="flex items-center justify-between">
        <div className="text-[10px] uppercase tracking-[0.2em] text-zinc-500 font-semibold">{label}</div>
        {Icon && (
          <div className={`w-7 h-7 rounded-md flex items-center justify-center border ${tones[tone]}`}>
            <Icon className="w-3.5 h-3.5" />
          </div>
        )}
      </div>
      <div className="mt-3 flex items-baseline gap-1.5">
        <div className="font-mono-num text-3xl font-semibold text-white">{value}</div>
        {unit && <div className="text-xs text-zinc-500">{unit}</div>}
      </div>
      {hint && <div className="mt-1 text-xs text-zinc-500">{hint}</div>}
    </motion.div>
  );
}

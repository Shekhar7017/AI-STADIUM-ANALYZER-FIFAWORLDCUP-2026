import React from "react";
import { useA11y, LANGUAGES } from "@/context/AccessibilityContext";
import { Contrast, Type, Zap, Languages, Accessibility as AccIcon, Volume2 } from "lucide-react";

export default function AccessibilityPage() {
  const { highContrast, setHighContrast, fontScale, setFontScale, reduceMotion, setReduceMotion, language, setLanguage } = useA11y();

  const readSample = () => {
    if (!("speechSynthesis" in window)) return;
    const u = new SpeechSynthesisUtterance("Welcome to MetLife Stadium. Your seat is in section 214, row K, seat 12. The nearest step-free entrance is Gate A.");
    u.lang = language;
    window.speechSynthesis.speak(u);
  };

  return (
    <div className="space-y-4">
      <div>
        <div className="text-[10px] tracking-[0.3em] uppercase text-emerald-400">Accessibility</div>
        <div className="font-display text-2xl md:text-3xl font-semibold">Every fan, every ability</div>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div className="glass rounded-lg p-4">
          <div className="flex items-center gap-2 text-[10px] uppercase tracking-widest text-zinc-500"><Contrast className="w-3 h-3" /> Display</div>
          <div className="mt-3 flex items-center justify-between">
            <div>
              <div className="text-sm">High contrast</div>
              <div className="text-xs text-zinc-500">Boost contrast for legibility</div>
            </div>
            <button onClick={() => setHighContrast(!highContrast)} data-testid="a11y-hc"
              aria-pressed={highContrast}
              className={`w-11 h-6 rounded-full ${highContrast ? "bg-blue-500" : "bg-white/10"} relative`}>
              <span className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white transition ${highContrast ? "translate-x-5" : ""}`} />
            </button>
          </div>
          <div className="mt-4">
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2"><Type className="w-3.5 h-3.5" /> Font size</div>
              <div className="font-mono-num">{Math.round(fontScale * 100)}%</div>
            </div>
            <input type="range" min={0.85} max={1.4} step={0.05} value={fontScale} onChange={(e) => setFontScale(Number(e.target.value))} data-testid="a11y-fontscale"
              className="w-full accent-blue-500 mt-2" />
          </div>
          <div className="mt-4 flex items-center justify-between">
            <div>
              <div className="text-sm">Reduce motion</div>
              <div className="text-xs text-zinc-500">Minimize animations</div>
            </div>
            <button onClick={() => setReduceMotion(!reduceMotion)} data-testid="a11y-rm"
              aria-pressed={reduceMotion}
              className={`w-11 h-6 rounded-full ${reduceMotion ? "bg-blue-500" : "bg-white/10"} relative`}>
              <span className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white transition ${reduceMotion ? "translate-x-5" : ""}`} />
            </button>
          </div>
        </div>

        <div className="glass rounded-lg p-4">
          <div className="flex items-center gap-2 text-[10px] uppercase tracking-widest text-zinc-500"><Languages className="w-3 h-3" /> Language & voice</div>
          <div className="mt-3">
            <label className="text-xs text-zinc-500">Interface & AI language</label>
            <select value={language} onChange={(e) => setLanguage(e.target.value)} data-testid="a11y-language"
              className="mt-1 w-full bg-white/5 border border-white/10 rounded-md px-3 py-2 outline-none text-sm">
              {LANGUAGES.map((l) => <option key={l.code} value={l.code} className="bg-[#12121A]">{l.label}</option>)}
            </select>
          </div>
          <button onClick={readSample} data-testid="a11y-tts-sample"
            className="mt-4 inline-flex items-center gap-2 px-3 py-2 rounded-md bg-blue-500/20 hover:bg-blue-500/30 text-blue-100 text-sm">
            <Volume2 className="w-4 h-4" /> Read sample announcement
          </button>
        </div>

        <div className="glass rounded-lg p-4 md:col-span-2">
          <div className="flex items-center gap-2 text-[10px] uppercase tracking-widest text-zinc-500"><AccIcon className="w-3 h-3" /> Assistance services</div>
          <div className="mt-3 grid md:grid-cols-3 gap-3 text-sm">
            {[
              { t: "Wheelchair routes", d: "Step-free path from Gate A to all sections. Priority elevators E1, E2." },
              { t: "Sign language support", d: "ISL / ASL video interpreter available at Info Kiosk 2." },
              { t: "Audio descriptions", d: "Match commentary in EN/ES/PT/FR available via kiosk headphones." },
              { t: "Sensory rooms", d: "Quiet rooms at Section 108 & 305 for sensory-sensitive fans." },
              { t: "Companion tickets", d: "Contact fan services at fan-services@stadiumai.io" },
              { t: "Assistance dogs", d: "Water bowls at all Gates. Rest area near Gate D." },
            ].map((s) => (
              <div key={s.t} className="rounded-md border border-white/5 bg-white/[0.03] p-3">
                <div className="font-medium">{s.t}</div>
                <div className="text-xs text-zinc-400 mt-1">{s.d}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

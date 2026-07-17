import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Trophy, Bot, Map, Radio, Leaf, ShieldAlert, Sparkles, ArrowRight, Play } from "lucide-react";

const FEATS = [
  { icon: Bot, title: "Gemini AI Assistant", desc: "Streaming multi-role chat with voice I/O in 8+ languages." },
  { icon: Map, title: "Interactive Stadium", desc: "SVG navigator with shortest paths & wheelchair-friendly routes." },
  { icon: Radio, title: "Crowd Intelligence", desc: "Canvas heatmap, live density, AI 30-minute surge forecasts." },
  { icon: ShieldAlert, title: "Operations Center", desc: "Incident classification, dispatch, volunteer & security ops." },
  { icon: Leaf, title: "Sustainability", desc: "Carbon, energy, water & waste with AI reduction advice." },
];

export default function Landing() {
  return (
    <div className="min-h-screen text-white relative">
      {/* Nav */}
      <header className="sticky top-0 z-30 backdrop-blur bg-[#05050A]/70 border-b border-white/5">
        <div className="max-w-7xl mx-auto flex items-center justify-between px-6 py-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-md bg-gradient-to-br from-blue-500 to-rose-500 flex items-center justify-center">
              <Trophy className="w-4 h-4" />
            </div>
            <div>
              <div className="font-display text-lg font-bold leading-none">StadiumAI</div>
              <div className="text-[10px] tracking-[0.2em] uppercase text-zinc-500">FIFA WC 2026</div>
            </div>
          </div>
          <nav className="hidden md:flex items-center gap-6 text-sm text-zinc-400">
            <a href="#features" className="hover:text-white">Platform</a>
            <a href="#gemini" className="hover:text-white">Gemini AI</a>
            <a href="#ops" className="hover:text-white">Operations</a>
            <a href="#sustain" className="hover:text-white">Sustainability</a>
          </nav>
          <Link to="/login" data-testid="cta-login-nav"
            className="text-sm px-3 py-1.5 rounded-md bg-white/5 hover:bg-white/10 border border-white/10">
            Sign in →
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10">
          <img src="https://images.pexels.com/photos/14460275/pexels-photo-14460275.jpeg"
               alt="Stadium at night" className="w-full h-full object-cover opacity-25" />
          <div className="absolute inset-0 bg-gradient-to-b from-[#05050A]/60 via-[#05050A]/80 to-[#05050A]" />
        </div>
        <div className="max-w-7xl mx-auto px-6 py-24 md:py-32 grid md:grid-cols-12 gap-10 items-center">
          <div className="md:col-span-7">
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}
              className="inline-flex items-center gap-2 text-xs px-3 py-1 rounded-full border border-white/10 bg-white/5 text-zinc-300">
              <Sparkles className="w-3.5 h-3.5 text-blue-400" /> Google Gemini · Vertex AI · Firebase-ready
            </motion.div>
            <h1 className="font-display text-5xl md:text-7xl font-bold mt-6 tracking-tight leading-[1.02]">
              The AI Operations Layer <br/>
              <span className="bg-gradient-to-r from-blue-400 via-white to-rose-400 bg-clip-text text-transparent">
                for FIFA World Cup 2026
              </span>
            </h1>
            <p className="mt-6 text-lg text-zinc-400 max-w-2xl">
              One control plane for stadium navigation, crowd intelligence, transport, sustainability,
              accessibility and multilingual assistance — powered by Google Gemini.
            </p>
            <div className="mt-8 flex items-center gap-3">
              <Link to="/login" data-testid="cta-launch-console"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-md bg-blue-500 hover:bg-blue-600 text-white text-sm font-medium">
                Launch Console <ArrowRight className="w-4 h-4" />
              </Link>
              <a href="#features"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-md bg-white/5 hover:bg-white/10 border border-white/10 text-sm">
                <Play className="w-4 h-4" /> See how it works
              </a>
            </div>
            <div className="mt-10 flex items-center gap-6 text-xs text-zinc-500">
              <div><span className="text-white font-mono-num text-2xl">104</span> matches</div>
              <div><span className="text-white font-mono-num text-2xl">16</span> host cities</div>
              <div><span className="text-white font-mono-num text-2xl">6M+</span> expected fans</div>
            </div>
          </div>
          <div className="md:col-span-5">
            <div className="glass rounded-xl p-4 grid grid-cols-2 gap-3">
              {[
                { l: "LIVE ATTENDANCE", v: "78,420", h: "MetLife · 95% cap" },
                { l: "TRANSPORT ON-TIME", v: "94.2%", h: "Metro Line 4" },
                { l: "ACTIVE ALERTS", v: "4", h: "1 high · 3 low" },
                { l: "CARBON SCORE", v: "82", h: "/ 100 · Green" },
              ].map((k) => (
                <div key={k.l} className="rounded-md bg-black/40 p-3 border border-white/5">
                  <div className="text-[10px] tracking-widest uppercase text-zinc-500">{k.l}</div>
                  <div className="font-mono-num text-2xl mt-1 text-white">{k.v}</div>
                  <div className="text-[11px] text-zinc-500">{k.h}</div>
                </div>
              ))}
              <div className="col-span-2 rounded-md bg-gradient-to-r from-blue-500/20 to-rose-500/20 p-3 border border-white/10">
                <div className="text-[10px] tracking-widest uppercase text-zinc-400">Gemini Suggestion</div>
                <div className="text-sm mt-1">Reroute 400 fans from Gate B to Gate D — surge in 8 min.</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="max-w-7xl mx-auto px-6 py-20">
        <div className="text-[10px] tracking-[0.3em] uppercase text-blue-400">The platform</div>
        <h2 className="font-display text-3xl md:text-5xl font-semibold mt-2 tracking-tight">
          Everything a host city needs.<br/>
          <span className="text-zinc-500">In one enterprise console.</span>
        </h2>
        <div className="mt-12 grid md:grid-cols-3 gap-4">
          {FEATS.map((f) => {
            const Icon = f.icon;
            return (
              <div key={f.title} className="glass rounded-lg p-5 border border-white/5 hover:border-white/15 transition-colors">
                <div className="w-9 h-9 rounded-md bg-blue-500/15 border border-blue-500/30 flex items-center justify-center">
                  <Icon className="w-4 h-4 text-blue-300" />
                </div>
                <div className="mt-4 font-display font-semibold">{f.title}</div>
                <div className="text-sm text-zinc-400 mt-1">{f.desc}</div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Gemini section */}
      <section id="gemini" className="max-w-7xl mx-auto px-6 py-20 grid md:grid-cols-2 gap-10 items-center">
        <div>
          <div className="text-[10px] tracking-[0.3em] uppercase text-rose-400">Gemini · Vertex AI</div>
          <h2 className="font-display text-3xl md:text-5xl font-semibold mt-2 tracking-tight">
            Real-time reasoning at stadium scale.
          </h2>
          <p className="mt-4 text-zinc-400">
            Streaming multi-turn assistant with role-aware prompts (Fan / Organizer / Volunteer / Staff),
            multilingual translation, incident classification, and 30-minute crowd forecasting.
          </p>
          <ul className="mt-6 space-y-2 text-sm text-zinc-300">
            <li>• Server-Sent Events streaming from FastAPI to React</li>
            <li>• Voice input (Web Speech) and voice output (SpeechSynthesis)</li>
            <li>• Session memory persisted in Firestore-compatible schema</li>
          </ul>
        </div>
        <div className="glass rounded-xl p-4">
          <img src="https://images.pexels.com/photos/17323801/pexels-photo-17323801.jpeg"
               alt="AI operations backend" className="rounded-md w-full h-72 object-cover" />
        </div>
      </section>

      {/* Ops + Sustain images */}
      <section id="ops" className="max-w-7xl mx-auto px-6 py-20 grid md:grid-cols-2 gap-6">
        <div className="glass rounded-xl p-4">
          <img src="https://images.unsplash.com/photo-1556695736-d287caebc48e"
               alt="Metro station" className="rounded-md w-full h-64 object-cover" />
          <div className="mt-4 font-display font-semibold">Transportation Intelligence</div>
          <p className="text-sm text-zinc-400 mt-1">Metro, bus, shuttle, parking & rideshare with ETA and AI recommendations.</p>
        </div>
        <div id="sustain" className="glass rounded-xl p-4">
          <img src="https://images.unsplash.com/photo-1508514177221-188b1cf16e9d"
               alt="Solar sustainability" className="rounded-md w-full h-64 object-cover" />
          <div className="mt-4 font-display font-semibold">Sustainability at Scale</div>
          <p className="text-sm text-zinc-400 mt-1">Carbon, energy, solar, water and recycling — with actionable AI recommendations.</p>
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-7xl mx-auto px-6 py-24 text-center">
        <h2 className="font-display text-4xl md:text-6xl font-bold tracking-tight">Ready for kick-off?</h2>
        <p className="mt-4 text-zinc-400">Launch the console and take command of your venue.</p>
        <div className="mt-8 flex items-center justify-center gap-3">
          <Link to="/login" data-testid="cta-launch-bottom"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-md bg-blue-500 hover:bg-blue-600 text-white text-sm font-medium">
            Launch StadiumAI Console <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      <footer className="border-t border-white/5 py-8 text-center text-xs text-zinc-500">
        © 2026 StadiumAI · Built with Google Gemini, Firebase, and Cloud Run · A PromptWars submission.
      </footer>
    </div>
  );
}

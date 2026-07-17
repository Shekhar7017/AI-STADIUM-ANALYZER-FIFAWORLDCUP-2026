import React, { useState } from "react";
import { api } from "@/lib/api";
import { useFetch } from "@/hooks/useFetch";
import { ShieldAlert, Users, Plus, ChevronRight } from "lucide-react";
import { toast } from "sonner";

const SEV_STYLES = {
  low: "bg-emerald-500/15 text-emerald-300",
  medium: "bg-amber-500/15 text-amber-300",
  high: "bg-rose-500/15 text-rose-300",
  critical: "bg-rose-600/25 text-rose-200 border border-rose-500/30",
};

export default function Operations() {
  const { data: incs, loading } = useFetch("/incidents", [], 15000);
  const { data: tasks } = useFetch("/volunteers/tasks", [], 30000);
  const [form, setForm] = useState({ title: "", description: "", zone: "Gate A" });
  const [submitting, setSubmitting] = useState(false);
  const [list, setList] = useState(null);
  const items = list ?? incs;

  const submit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    setSubmitting(true);
    try {
      const r = await api.post("/incidents", form);
      toast.success("Incident logged. AI classified & recommendation ready.");
      const fresh = await api.get("/incidents");
      setList(fresh.data);
      setForm({ title: "", description: "", zone: "Gate A" });
    } catch (e) {
      toast.error("Failed to create incident");
    } finally {
      setSubmitting(false);
    }
  };

  const resolve = async (id) => {
    await api.patch(`/incidents/${id}?status=resolved`);
    const fresh = await api.get("/incidents");
    setList(fresh.data);
    toast.success("Marked as resolved");
  };

  return (
    <div className="space-y-4">
      <div>
        <div className="text-[10px] tracking-[0.3em] uppercase text-rose-400">Operations Center</div>
        <div className="font-display text-2xl md:text-3xl font-semibold">Incidents, dispatch & AI triage</div>
      </div>

      <div className="grid lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 space-y-3">
          <div className="glass rounded-lg p-4">
            <div className="flex items-center gap-2 mb-3">
              <ShieldAlert className="w-4 h-4 text-rose-300" />
              <div className="text-[10px] uppercase tracking-widest text-zinc-500">Live incidents</div>
            </div>
            <div className="space-y-2 max-h-[420px] overflow-auto pr-1" data-testid="incident-list">
              {loading && <div className="text-sm text-zinc-500">Loading…</div>}
              {(items || []).map((i) => (
                <div key={i.id} className="rounded-md border border-white/5 bg-white/[0.03] p-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <div className="font-medium">{i.title}</div>
                        <span className={`text-[10px] uppercase tracking-widest px-2 py-0.5 rounded-full ${SEV_STYLES[i.severity] || SEV_STYLES.medium}`}>{i.severity}</span>
                        <span className="text-[10px] uppercase tracking-widest text-zinc-500">· {i.category}</span>
                      </div>
                      <div className="text-xs text-zinc-400 mt-1">{i.description}</div>
                      <div className="text-[11px] text-zinc-500 mt-1">Zone: {i.zone} · Status: <span className={i.status === "resolved" ? "text-emerald-300" : "text-amber-300"}>{i.status}</span></div>
                    </div>
                    {i.status !== "resolved" && (
                      <button onClick={() => resolve(i.id)} data-testid={`resolve-${i.id}`}
                        className="text-xs px-2.5 py-1 rounded bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25">
                        Resolve
                      </button>
                    )}
                  </div>
                  {i.ai_recommendation && (
                    <div className="mt-3 rounded-md bg-blue-500/10 border border-blue-500/20 px-3 py-2 text-xs text-blue-100">
                      <span className="uppercase tracking-widest text-blue-300 mr-2">Gemini →</span>{i.ai_recommendation}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 space-y-3">
          <form onSubmit={submit} className="glass rounded-lg p-4 space-y-2" data-testid="new-incident-form">
            <div className="text-[10px] uppercase tracking-widest text-zinc-500 flex items-center gap-2"><Plus className="w-3 h-3" /> Report incident</div>
            <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Title" data-testid="incident-title"
              className="w-full bg-white/5 border border-white/10 rounded-md px-3 py-2 outline-none focus:border-blue-400 text-sm" />
            <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Description" rows={3}
              data-testid="incident-desc"
              className="w-full bg-white/5 border border-white/10 rounded-md px-3 py-2 outline-none focus:border-blue-400 text-sm" />
            <input value={form.zone} onChange={(e) => setForm({ ...form, zone: e.target.value })} placeholder="Zone" data-testid="incident-zone"
              className="w-full bg-white/5 border border-white/10 rounded-md px-3 py-2 outline-none focus:border-blue-400 text-sm" />
            <button disabled={submitting} data-testid="incident-submit"
              className="w-full inline-flex justify-center items-center gap-2 rounded-md bg-rose-500 hover:bg-rose-600 text-white px-3 py-2 text-sm disabled:opacity-50">
              {submitting ? "Classifying with Gemini…" : "Log & Auto-Classify"}
            </button>
          </form>

          <div className="glass rounded-lg p-4">
            <div className="flex items-center gap-2 mb-3">
              <Users className="w-4 h-4 text-blue-300" />
              <div className="text-[10px] uppercase tracking-widest text-zinc-500">Volunteer tasks</div>
            </div>
            <div className="space-y-2">
              {(tasks?.tasks || []).map((t) => (
                <div key={t.id} className="rounded-md border border-white/5 bg-white/[0.03] p-3">
                  <div className="flex items-center justify-between">
                    <div className="font-medium text-sm">{t.title}</div>
                    <span className={`text-[10px] uppercase tracking-widest px-2 py-0.5 rounded-full ${SEV_STYLES[t.priority] || "bg-white/10 text-zinc-300"}`}>{t.priority}</span>
                  </div>
                  <div className="text-xs text-zinc-500 mt-1">{t.zone}</div>
                  <div className="text-xs text-blue-200 mt-1 flex items-center gap-1"><ChevronRight className="w-3 h-3" /> {t.ai_tip}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

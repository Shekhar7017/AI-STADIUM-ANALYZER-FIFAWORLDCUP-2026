import React from "react";
import AIChatDock from "@/components/ai/AIChatDock";

export default function AssistantPage() {
  return (
    <div className="space-y-4">
      <div>
        <div className="text-[10px] tracking-[0.3em] uppercase text-violet-400">Gemini AI Assistant</div>
        <div className="font-display text-2xl md:text-3xl font-semibold">Talk to StadiumAI</div>
        <div className="text-sm text-zinc-500">Streaming, multilingual, voice-enabled. Role-aware answers.</div>
      </div>
      <div className="h-[70vh] max-h-[720px]">
        <AIChatDock inline />
      </div>
    </div>
  );
}

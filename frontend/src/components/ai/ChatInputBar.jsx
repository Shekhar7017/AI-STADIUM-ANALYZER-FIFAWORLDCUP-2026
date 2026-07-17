import React from "react";
import { Mic, Send, Loader2 } from "lucide-react";

/**
 * ChatInputBar — presentational input with mic + send controls.
 */
export default function ChatInputBar({ value, onChange, onSend, streaming, listening, onMic }) {
  return (
    <div className="border-t border-white/5 p-3">
      <div className="flex items-center gap-2 rounded-md bg-white/5 px-2">
        <button
          onClick={onMic}
          disabled={listening}
          aria-label="Voice input"
          data-testid="mic-btn"
          className={`p-1.5 rounded ${listening ? "text-rose-400" : "text-zinc-400 hover:text-white"}`}
        >
          <Mic className={`w-4 h-4 ${listening ? "animate-pulse" : ""}`} />
        </button>
        <input
          data-testid="chat-input"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && onSend()}
          placeholder="Ask StadiumAI…"
          className="flex-1 bg-transparent py-2 outline-none text-sm placeholder:text-zinc-500"
        />
        <button
          onClick={onSend}
          disabled={streaming || !value.trim()}
          aria-label="Send"
          data-testid="chat-send-btn"
          className="p-1.5 rounded text-blue-400 hover:text-white disabled:opacity-30"
        >
          {streaming ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
        </button>
      </div>
    </div>
  );
}

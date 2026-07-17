import React, { useEffect, useRef } from "react";
import { Loader2, Volume2 } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

/**
 * ChatMessageList — presentational component for the streaming chat list.
 */
export default function ChatMessageList({ messages, streaming, language, emptyState }) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, streaming]);

  const speak = (text) => {
    if (!("speechSynthesis" in window)) return;
    const u = new SpeechSynthesisUtterance(text);
    u.lang = language;
    window.speechSynthesis.speak(u);
  };

  return (
    <div ref={ref} className="flex-1 overflow-y-auto px-4 py-4 space-y-3" data-testid="chat-scroll">
      {messages.length === 0 && emptyState}
      {messages.map((m) => (
        <div key={m.id} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
          <div className={`max-w-[85%] rounded-lg px-3 py-2 text-sm whitespace-pre-wrap ${
            m.role === "user" ? "bg-blue-500/20 border border-blue-400/30 text-white" : "bg-white/5 border border-white/5 text-zinc-100"
          }`}>
            {m.content ? (
              <div className="prose prose-invert max-w-none prose-p:my-2 prose-heading:my-2 prose-ul:my-2 prose-ol:my-2 prose-li:my-1">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {m.content}
                </ReactMarkdown>
              </div>) : ( streaming && <Loader2 className="w-3 h-3 animate-spin"/>
            )}
            {m.role === "assistant" && m.content && (
              <button onClick={() => speak(m.content)} aria-label="Read aloud" className="ml-2 text-zinc-500 hover:text-blue-300 align-middle">
                <Volume2 className="w-3 h-3 inline" />
              </button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

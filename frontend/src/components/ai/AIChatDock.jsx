import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Bot, Sparkles, X } from "lucide-react";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { useA11y } from "@/context/AccessibilityContext";
import useChatStream from "@/hooks/useChatStream";
import ChatMessageList from "@/components/ai/ChatMessageList";
import ChatInputBar from "@/components/ai/ChatInputBar";

function EmptyState({ userName, suggestions, onPick }) {
  return (
    <div className="space-y-3">
      <div className="text-sm text-zinc-400">Hi {userName} 👋 — ask me anything about the stadium, your seat, transport, incidents, or ops.</div>
      <div className="grid grid-cols-1 gap-2">
        {suggestions.slice(0, 4).map((s) => (
          <button
            key={s}
            onClick={() => onPick(s)}
            data-testid={`suggest-${s.slice(0, 20).replace(/\s+/g, "-")}`}
            className="text-left text-xs px-3 py-2 rounded-md bg-white/5 hover:bg-white/10 border border-white/5 text-zinc-300"
          >
            {s}
          </button>
        ))}
      </div>
    </div>
  );
}

function ChatHeader({ role, inline, onClose }) {
  return (
    <div className="flex items-center justify-between px-4 py-3 border-b border-white/5">
      <div className="flex items-center gap-2">
        <div className="w-7 h-7 rounded-md bg-gradient-to-br from-blue-500 to-emerald-400 flex items-center justify-center">
          <Sparkles className="w-3.5 h-3.5 text-white" />
        </div>
        <div>
          <div className="text-sm font-semibold">StadiumAI Assistant</div>
          <div className="text-[10px] uppercase tracking-widest text-zinc-500">Gemini · {role}</div>
        </div>
      </div>
      {!inline && (
        <button onClick={onClose} aria-label="Close assistant" className="text-zinc-400 hover:text-white" data-testid="close-ai-dock">
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}

export default function AIChatDock({ inline = false }) {
  const { user } = useAuth();
  const { language } = useA11y();
  const [open, setOpen] = useState(inline);
  const [input, setInput] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [listening, setListening] = useState(false);
  const recRef = useRef(null);

  const sessionId = `sess-${user?.id}-${user?.role}`;
  const { messages, streaming, stream } = useChatStream({
    sessionId,
    role: user?.role || "fan",
    language,
  });

  useEffect(() => {
    let mounted = true;
    api.get(`/ai/suggestions?role=${user?.role || "fan"}`)
      .then((r) => { if (mounted) setSuggestions(r.data.suggestions || []); })
      .catch((e) => console.error("Suggestions fetch failed", e));
    return () => { mounted = false; };
  }, [user?.role]);

  const send = (text) => {
    const msg = (text ?? input).trim();
    if (!msg) return;
    setInput("");
    stream(msg);
  };

  const startListening = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return alert("Speech recognition not supported in this browser");
    const r = new SR();
    r.lang = language === "en" ? "en-US" : language;
    r.interimResults = false;
    r.maxAlternatives = 1;
    r.onresult = (e) => {
      const text = e.results[0][0].transcript;
      setInput(text);
      setListening(false);
    };
    r.onend = () => setListening(false);
    r.onerror = () => setListening(false);
    recRef.current = r;
    setListening(true);
    r.start();
  };

  const Body = (
    <div className="flex flex-col h-full">
      <ChatHeader role={user?.role} inline={inline} onClose={() => setOpen(false)} />
      <ChatMessageList
        messages={messages}
        streaming={streaming}
        language={language}
        emptyState={<EmptyState userName={user?.name} suggestions={suggestions} onPick={send} />}
      />
      <ChatInputBar
        value={input}
        onChange={setInput}
        onSend={() => send()}
        streaming={streaming}
        listening={listening}
        onMic={startListening}
      />
    </div>
  );

  if (inline) return <div className="h-full glass rounded-lg" data-testid="ai-assistant-inline">{Body}</div>;

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-24 right-6 w-[380px] h-[560px] rounded-xl glass shadow-2xl z-40 overflow-hidden"
            data-testid="ai-dock-panel"
          >
            {Body}
          </motion.div>
        )}
      </AnimatePresence>
      <button
        onClick={() => setOpen((v) => !v)}
        aria-label="Toggle AI assistant"
        data-testid="ai-dock-toggle"
        className="fixed bottom-6 right-6 z-40 w-14 h-14 rounded-full bg-gradient-to-br from-blue-500 to-emerald-400 shadow-lg shadow-blue-500/30 flex items-center justify-center hover:scale-105 transition-transform"
      >
        <Bot className="w-6 h-6 text-white" />
      </button>
    </>
  );
}

import { useCallback, useState } from "react";
import { API_BASE } from "@/lib/api";

/**
 * useChatStream — encapsulates the SSE streaming chat state machine.
 * Handles: message list, current input, streaming flag, and network parsing.
 */
export default function useChatStream({ sessionId, role, language }) {
  const [messages, setMessages] = useState([]);
  const [streaming, setStreaming] = useState(false);

  const stream = useCallback(async (message) => {
    if (!message || streaming) return;
    setMessages((m) => [...m, { id: `u-${Date.now()}`, role: "user", content: message }, { id: `a-${Date.now() + 1}`, role: "assistant", content: "" }]);
    setStreaming(true);
    try {
      const resp = await fetch(`${API_BASE}/ai/chat/stream`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ session_id: sessionId, role, message, language }),
      });
      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let buf = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buf += decoder.decode(value, { stream: true });
        const parts = buf.split("\n\n");
        buf = parts.pop() || "";
        for (const p of parts) {
          const line = p.trim();
          if (!line.startsWith("data:")) continue;
          try {
            const data = JSON.parse(line.slice(5).trim());
            if (data.delta) {
              setMessages((m) => {
                const c = [...m];
                c[c.length - 1] = { ...c[c.length - 1], content: (c[c.length - 1].content || "") + data.delta };
                return c;
              });
            }
            if (data.done && data.full) {
              setMessages((m) => {
                const c = [...m];
                c[c.length - 1] = { ...c[c.length - 1], content: data.full };
                return c;
              });
            }
          } catch (err) {
            console.error("SSE parse error", err, line);
          }
        }
      }
    } catch (err) {
      console.error("Chat stream error", err);
      setMessages((m) => {
        const c = [...m];
        c[c.length - 1] = { ...c[c.length - 1], content: "⚠️ AI stream error. Please retry." };
        return c;
      });
    } finally {
      setStreaming(false);
    }
  }, [sessionId, role, language, streaming]);

  return { messages, streaming, stream };
}

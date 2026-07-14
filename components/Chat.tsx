"use client";

import { useState } from "react";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, isToolUIPart } from "ai";

export default function Chat() {
  const [input, setInput] = useState("");
  const { messages, sendMessage, status, error } = useChat({
    transport: new DefaultChatTransport({ api: "/api/chat" }),
  });

  const busy = status === "submitted" || status === "streaming";

  function send(text: string) {
    const trimmed = text.trim();
    if (!trimmed || busy) return;
    sendMessage({ text: trimmed });
    setInput("");
  }

  return (
    <div className="chat">
      {messages.length === 0 && (
        <p className="hint">
          Say hello, or ask your assistant something. It answers from the
          Knowledge and Inventory you add on the <strong>Manage</strong> tab.
        </p>
      )}

      <div className="messages">
        {messages.map((message) => (
          <div key={message.id} className={`msg ${message.role}`}>
            {message.parts.map((part, i) => {
              if (part.type === "text") {
                return <span key={i}>{part.text}</span>;
              }
              if (isToolUIPart(part)) {
                const name = part.type.replace("tool-", "");
                return (
                  <div key={i} className="tool">
                    🔧 {name} — {part.state.replace("-", " ")}
                  </div>
                );
              }
              return null;
            })}
          </div>
        ))}
        {status === "submitted" && (
          <div className="msg assistant tool">Thinking…</div>
        )}
        {error && (
          <div className="error">
            Something went wrong. Check the <strong>Manage → Setup</strong> tab to
            make sure your API key is set, then try again.
          </div>
        )}
      </div>

      <div className="composer">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            send(input);
          }}
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type a message…"
            autoFocus
          />
          <button type="submit" disabled={busy || !input.trim()}>
            Send
          </button>
        </form>
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";
import Chat from "@/components/Chat";
import ManagePanel from "@/components/ManagePanel";

export default function Page() {
  const [tab, setTab] = useState<"chat" | "manage">("chat");

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">🤖 Your AI Assistant</div>
        <nav className="tabs">
          <button
            className={`tab ${tab === "chat" ? "active" : ""}`}
            onClick={() => setTab("chat")}
          >
            Chat
          </button>
          <button
            className={`tab ${tab === "manage" ? "active" : ""}`}
            onClick={() => setTab("manage")}
          >
            Manage
          </button>
        </nav>
      </header>

      <main className="main">
        {tab === "chat" ? <Chat /> : <ManagePanel />}
      </main>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";

type Section = "setup" | "prompt" | "knowledge" | "inventory";

export default function ManagePanel() {
  const [section, setSection] = useState<Section>("setup");

  return (
    <div className="manage">
      <div className="subtabs">
        {(
          [
            ["setup", "Setup"],
            ["prompt", "System Prompt"],
            ["knowledge", "Knowledge"],
            ["inventory", "Inventory"],
          ] as [Section, string][]
        ).map(([key, label]) => (
          <button
            key={key}
            className={`subtab ${section === key ? "active" : ""}`}
            onClick={() => setSection(key)}
          >
            {label}
          </button>
        ))}
      </div>

      {section === "setup" && <SetupTab />}
      {section === "prompt" && <PromptTab />}
      {section === "knowledge" && <KnowledgeTab />}
      {section === "inventory" && <InventoryTab />}
    </div>
  );
}

// ---------------------------------------------------------------- Setup ----

function SetupTab() {
  const [keyPresent, setKeyPresent] = useState<boolean | null>(null);
  const [testing, setTesting] = useState(false);
  const [result, setResult] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/status")
      .then((r) => r.json())
      .then((d) => setKeyPresent(Boolean(d.keyPresent)))
      .catch(() => setKeyPresent(false));
  }, []);

  async function test() {
    setTesting(true);
    setResult(null);
    try {
      const r = await fetch("/api/status", { method: "POST" });
      const d = await r.json();
      setResult(d.ok ? "✅ Connected! Your key works." : `⚠️ ${d.error}`);
      if (d.ok) setKeyPresent(true);
    } catch {
      setResult("⚠️ Could not reach the server. Try again.");
    } finally {
      setTesting(false);
    }
  }

  return (
    <section className="panel">
      <h2>Connect your assistant's brain</h2>
      <p className="muted">
        Your assistant thinks using Claude, which it reaches with an API key — a
        password that bills usage. The key lives in Replit's <strong>Secrets</strong>,
        never in this app.
      </p>

      <div className={`status ${keyPresent ? "ok" : "warn"}`}>
        {keyPresent === null
          ? "Checking…"
          : keyPresent
            ? "✅ A key is set in this workspace."
            : "⚠️ No key found yet."}
      </div>

      <ol className="steps">
        <li>Open the <strong>Secrets</strong> tab (the padlock icon) in the Replit sidebar.</li>
        <li>Create a secret named exactly <code>ANTHROPIC_API_KEY</code>.</li>
        <li>Paste in the key you created at console.anthropic.com.</li>
        <li>Stop and re-run the app, then click <strong>Test connection</strong> below.</li>
      </ol>

      <button className="btn primary" onClick={test} disabled={testing}>
        {testing ? "Testing…" : "Test connection"}
      </button>
      {result && <div className="result">{result}</div>}
    </section>
  );
}

// ------------------------------------------------------------- Prompt ----

function PromptTab() {
  const [value, setValue] = useState("");
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/config")
      .then((r) => r.json())
      .then((d) => setValue(d.systemPrompt ?? ""))
      .finally(() => setLoading(false));
  }, []);

  async function save() {
    setSaved(false);
    await fetch("/api/config", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ systemPrompt: value }),
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  }

  return (
    <section className="panel">
      <h2>Personality &amp; rules</h2>
      <p className="muted">
        This is who your assistant is and how it behaves. Tell it its role, its
        tone, and what it should do when it doesn&apos;t know something.
      </p>
      <textarea
        className="prompt-input"
        value={loading ? "Loading…" : value}
        onChange={(e) => setValue(e.target.value)}
        rows={12}
        disabled={loading}
      />
      <div className="row">
        <button className="btn primary" onClick={save} disabled={loading}>
          Save
        </button>
        {saved && <span className="saved">Saved ✓</span>}
      </div>
    </section>
  );
}

// ----------------------------------------------------------- Knowledge ----

type Entry = { id: string; title: string; content: string };

function KnowledgeTab() {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);

  function load() {
    fetch("/api/knowledge")
      .then((r) => r.json())
      .then(setEntries);
  }
  useEffect(load, []);

  function reset() {
    setTitle("");
    setContent("");
    setEditingId(null);
    setCreating(false);
  }

  async function submit() {
    if (!title.trim() || !content.trim()) return;
    if (editingId) {
      await fetch(`/api/knowledge/${editingId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, content }),
      });
    } else {
      await fetch("/api/knowledge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, content }),
      });
    }
    reset();
    load();
  }

  async function remove(id: string) {
    await fetch(`/api/knowledge/${id}`, { method: "DELETE" });
    if (editingId === id) reset();
    load();
  }

  function startEdit(entry: Entry) {
    setEditingId(entry.id);
    setCreating(true);
    setTitle(entry.title);
    setContent(entry.content);
  }

  return (
    <section className="panel">
      <div className="panel-head">
        <div>
          <h2>Knowledge</h2>
          <p className="muted">
            Facts, policies, and answers your assistant can use. It replies from
            these — and admits when it doesn&apos;t know.
          </p>
        </div>
        {!creating && (
          <button className="btn primary" onClick={() => setCreating(true)}>
            + New entry
          </button>
        )}
      </div>

      {creating && (
        <div className="editor">
          <input
            className="text-input"
            placeholder="Title (e.g. Opening hours)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <textarea
            className="text-input"
            placeholder="Paste or type the content here…"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={6}
          />
          <div className="row">
            <button className="btn primary" onClick={submit}>
              {editingId ? "Save changes" : "Create"}
            </button>
            <button className="btn ghost" onClick={reset}>
              Cancel
            </button>
          </div>
        </div>
      )}

      <div className="cards">
        {entries.length === 0 && !creating && (
          <p className="muted">No entries yet. Click “New entry” to add one.</p>
        )}
        {entries.map((e) => (
          <div key={e.id} className="card">
            <div className="card-body">
              <div className="card-title">{e.title}</div>
              <div className="card-text">{e.content}</div>
            </div>
            <div className="card-actions">
              <button className="btn small" onClick={() => startEdit(e)}>
                Edit
              </button>
              <button className="btn small danger" onClick={() => remove(e.id)}>
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

// ----------------------------------------------------------- Inventory ----

type Row = { id: string } & Record<string, string>;
type Inv = { columns: string[]; rows: Row[] };

function tempId() {
  return "tmp_" + Math.random().toString(36).slice(2, 9);
}

function InventoryTab() {
  const [inv, setInv] = useState<Inv>({ columns: [], rows: [] });
  const [saved, setSaved] = useState(false);

  function load() {
    fetch("/api/inventory")
      .then((r) => r.json())
      .then(setInv);
  }
  useEffect(load, []);

  function renameColumn(index: number, name: string) {
    setInv((prev) => {
      const old = prev.columns[index];
      const columns = [...prev.columns];
      columns[index] = name;
      const rows = prev.rows.map((r) => {
        const nr: Row = { id: r.id };
        prev.columns.forEach((c, i) => {
          nr[i === index ? name : c] = r[c] ?? "";
        });
        void old;
        return nr;
      });
      return { columns, rows };
    });
  }

  function addColumn() {
    setInv((prev) => {
      const name = `Column ${prev.columns.length + 1}`;
      return {
        columns: [...prev.columns, name],
        rows: prev.rows.map((r) => ({ ...r, [name]: "" })),
      };
    });
  }

  function removeColumn(col: string) {
    setInv((prev) => ({
      columns: prev.columns.filter((c) => c !== col),
      rows: prev.rows.map(({ [col]: _drop, ...rest }) => rest as Row),
    }));
  }

  function addRow() {
    setInv((prev) => {
      const row: Row = { id: tempId() };
      prev.columns.forEach((c) => (row[c] = ""));
      return { ...prev, rows: [...prev.rows, row] };
    });
  }

  function setCell(id: string, col: string, value: string) {
    setInv((prev) => ({
      ...prev,
      rows: prev.rows.map((r) => (r.id === id ? { ...r, [col]: value } : r)),
    }));
  }

  function removeRow(id: string) {
    setInv((prev) => ({ ...prev, rows: prev.rows.filter((r) => r.id !== id) }));
  }

  async function save() {
    setSaved(false);
    const r = await fetch("/api/inventory", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(inv),
    });
    const d = await r.json();
    if (d.columns) setInv(d);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  }

  return (
    <section className="panel">
      <div className="panel-head">
        <div>
          <h2>Inventory</h2>
          <p className="muted">
            A simple table your assistant can look things up in — products,
            services, events, records. Rename the columns to fit your idea.
          </p>
        </div>
      </div>

      <div className="table-wrap">
        <table className="grid">
          <thead>
            <tr>
              {inv.columns.map((col, i) => (
                <th key={i}>
                  <input
                    className="col-input"
                    value={col}
                    onChange={(e) => renameColumn(i, e.target.value)}
                  />
                  <button
                    className="col-x"
                    title="Delete column"
                    onClick={() => removeColumn(col)}
                  >
                    ×
                  </button>
                </th>
              ))}
              <th className="th-add">
                <button className="btn small" onClick={addColumn}>
                  + Column
                </button>
              </th>
            </tr>
          </thead>
          <tbody>
            {inv.rows.map((row) => (
              <tr key={row.id}>
                {inv.columns.map((col) => (
                  <td key={col}>
                    <input
                      className="cell-input"
                      value={row[col] ?? ""}
                      onChange={(e) => setCell(row.id, col, e.target.value)}
                    />
                  </td>
                ))}
                <td>
                  <button
                    className="btn small danger"
                    onClick={() => removeRow(row.id)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="row">
        <button className="btn ghost" onClick={addRow} disabled={inv.columns.length === 0}>
          + Add row
        </button>
        <button className="btn primary" onClick={save}>
          Save inventory
        </button>
        {saved && <span className="saved">Saved ✓</span>}
      </div>
    </section>
  );
}

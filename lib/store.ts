// The "database" for your assistant — three JSON files in /data.
//
// You should NOT need to edit this file. Everything here is read and written by
// the Manage screen in the app (Setup, System Prompt, Knowledge, Inventory).
//
// ⚠️ Where does the data live? These files persist in your Replit workspace
// while you build. If you DEPLOY the app, the deployed copy's files reset — that's
// why "real" apps eventually need a database (that's the extra-credit challenge).
import fs from "node:fs";
import path from "node:path";

const DATA_DIR = path.join(process.cwd(), "data");
const CONFIG_FILE = path.join(DATA_DIR, "config.json");
const KNOWLEDGE_FILE = path.join(DATA_DIR, "knowledge.json");
const INVENTORY_FILE = path.join(DATA_DIR, "inventory.json");

export type Config = { systemPrompt: string };
export type KnowledgeEntry = { id: string; title: string; content: string };
export type InventoryRow = { id: string } & Record<string, string>;
export type Inventory = { columns: string[]; rows: InventoryRow[] };

// ---- tiny helpers ---------------------------------------------------------

function readJSON<T>(file: string, fallback: T): T {
  try {
    return JSON.parse(fs.readFileSync(file, "utf-8")) as T;
  } catch {
    return fallback;
  }
}

function writeJSON(file: string, data: unknown): void {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(file, JSON.stringify(data, null, 2), "utf-8");
}

export function newId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

// ---- config (the system prompt) ------------------------------------------

const DEFAULT_PROMPT =
  "You are a friendly, helpful assistant. Answer from your knowledge and inventory. If you don't know, say so honestly.";

export function readConfig(): Config {
  return readJSON<Config>(CONFIG_FILE, { systemPrompt: DEFAULT_PROMPT });
}

export function writeConfig(config: Config): void {
  writeJSON(CONFIG_FILE, config);
}

// ---- knowledge ------------------------------------------------------------

export function readKnowledge(): KnowledgeEntry[] {
  return readJSON<KnowledgeEntry[]>(KNOWLEDGE_FILE, []);
}

export function writeKnowledge(entries: KnowledgeEntry[]): void {
  writeJSON(KNOWLEDGE_FILE, entries);
}

// ---- inventory ------------------------------------------------------------

export function readInventory(): Inventory {
  return readJSON<Inventory>(INVENTORY_FILE, { columns: [], rows: [] });
}

export function writeInventory(inventory: Inventory): void {
  writeJSON(INVENTORY_FILE, inventory);
}

// ---- search (used by the assistant's tools) -------------------------------

const STOP_WORDS = new Set([
  "the", "and", "for", "are", "you", "your", "our", "what", "how", "who", "why",
  "can", "get", "got", "have", "has", "had", "does", "did", "was", "were", "with",
  "this", "that", "about", "from", "into", "out", "not", "but", "all", "any",
  "would", "could", "should", "when", "where", "which", "there", "their", "them",
  "they", "will", "tell", "give", "need", "want", "know", "please", "much", "many",
  "long", "some", "here", "just", "a", "an", "of", "to", "is", "it", "do",
]);

function words(text: string): Set<string> {
  return new Set((text.toLowerCase().match(/[a-z0-9]+/g) ?? []).filter((w) => w.length >= 3));
}

export function searchKnowledge(query: string) {
  const queryWords = [...words(query)].filter((w) => !STOP_WORDS.has(w));
  const entries = readKnowledge();

  const matches = entries
    .filter((doc) => {
      const docWords = words(`${doc.title} ${doc.content}`);
      return queryWords.length === 0
        ? false
        : queryWords.some((w) => docWords.has(w));
    })
    .map(({ title, content }) => ({ title, content }));

  if (matches.length === 0) {
    return {
      result: "NO_KNOWLEDGE_FOUND" as const,
      message: `Nothing in the knowledge base matches: "${query}".`,
      documents: [],
    };
  }
  return { result: "FOUND" as const, documents: matches };
}

export function lookupInventory(query: string) {
  const { columns, rows } = readInventory();
  const q = query.trim().toLowerCase();
  const matches = q
    ? rows.filter((row) =>
        columns.some((col) => (row[col] ?? "").toLowerCase().includes(q)),
      )
    : rows;

  if (matches.length === 0) {
    return {
      result: "NO_ITEMS_FOUND" as const,
      message: `No inventory items match: "${query}".`,
      columns,
      items: [],
    };
  }
  // Return items without the internal id.
  const items = matches.map(({ id: _id, ...rest }) => rest);
  return { result: "FOUND" as const, columns, items };
}

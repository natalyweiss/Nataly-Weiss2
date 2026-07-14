# Replit AI Assistant Starter

A tiny, real AI assistant students customize in a "vibe coding" class — **entirely
from a Manage screen in the browser**, so nobody has to edit code or files.

- **Chat** tab — talk to the assistant (Claude, server-side).
- **Manage** tab — four sections that write to `/data/*.json`:
  - **Setup** — checks the API key and tests the connection (key lives in Replit Secrets).
  - **System Prompt** — the assistant's personality & rules (`data/config.json`).
  - **Knowledge** — create/edit/delete entries the assistant answers from (`data/knowledge.json`).
  - **Inventory** — a renamable table the assistant can look things up in (`data/inventory.json`).

The assistant has two tools (`searchKnowledge`, `lookupInventory`) that read those
same files, so edits in Manage take effect on the next message.

## Run it

- **Replit (the class path):** Import from GitHub → add `ANTHROPIC_API_KEY` in the
  **Secrets** tab → **Run**. See [`STUDENT_GUIDE.md`](STUDENT_GUIDE.md).
- **Local:** `npm install`, copy `.env.example` to `.env.local` and add your key,
  then `npm run dev`.

Model is `claude-haiku-4-5` (cheap). Get a key at
[console.anthropic.com](https://console.anthropic.com).

## The persistence lesson (by design)

Edits save to JSON files, which persist in the Replit **workspace** while building.
On a **deployed** app the filesystem resets, so saved edits won't stick there —
which is exactly why real apps move to a database. That's the extra-credit path.

## Architecture

```
app/page.tsx              Chat | Manage tabs
components/Chat.tsx        the chat UI (streams from /api/chat)
components/ManagePanel.tsx Setup · System Prompt · Knowledge · Inventory
app/api/chat/route.ts      Claude call; system prompt read fresh from config.json
app/api/config|knowledge|inventory|status/  CRUD + key-status routes
lib/store.ts               reads/writes the /data JSON files + search
lib/tools.ts               searchKnowledge + lookupInventory (the assistant's tools)
```

## Extra credit

- **A new tool** — add an action in `lib/tools.ts`, register it in `app/api/chat/route.ts`.
- **A real data store** — swap file writes for Replit's built-in Database (survives deploy).
- **Go live** — Replit **Deploy** for a public URL.

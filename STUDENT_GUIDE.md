# Build Your Own AI Assistant 🤖

By the end you'll have a working AI assistant — one that knows *your* stuff and
answers from it. No coding required. You'll do everything from the app's
**Manage** screen.

---

## Step 1 — Open it in Replit

1. In Replit: **Create → Import from GitHub** → paste this repo's URL.
2. Click **Run**. When the preview appears, you'll see your assistant. 🎉

## Step 2 — Connect the brain (your API key)

Your assistant thinks using Claude, which needs an API key (a password that bills
usage). You made one before class at [console.anthropic.com](https://console.anthropic.com).

1. Click the **Manage** tab, then **Setup**.
2. Follow the steps to add `ANTHROPIC_API_KEY` in Replit's **Secrets**.
3. Re-run the app and click **Test connection**. Green means you're good.

## Step 3 — Make it yours (all in the Manage tab)

- **System Prompt** — who your assistant is, how it talks, and what it won't do.
- **Knowledge** — click **New entry**, give it a title, paste in the content, save.
  Your assistant answers from these. Add as many as you like.
- **Inventory** — a simple table for things it should look up (products, services,
  events…). Rename the columns to fit your idea; add rows; **Save inventory**.

Then click **Chat** and try it. Edit, re-ask, repeat — that's the whole loop.

> Tip: ask your assistant something you *didn't* give it, and watch it admit it
> doesn't know. That honesty is on purpose.

## Extra credit (if you finish early)

- **Give it an action.** Add a new tool in `lib/tools.ts` and register it in
  `app/api/chat/route.ts` (there's a `👉 EXTRA CREDIT` note in each).
- **Give it memory.** Right now your data lives in files. Try Replit's built-in
  Database so it survives a deploy.
- **Put it online.** Click **Deploy** in Replit to get a public URL.

## Stuck?

- **"Something went wrong" in Chat** → check **Manage → Setup**; your key probably
  isn't set. Add it in Secrets and re-run.
- **An edit didn't take** → make sure you clicked **Save** on that tab.

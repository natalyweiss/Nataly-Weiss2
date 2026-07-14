// GET: is the API key present? POST: actually try a tiny call to test it.
// Backs the "Setup" tab. The app can't SET the key (that's Replit Secrets, on
// purpose — the key never lives in the app). It can only check that it works.
import { anthropic } from "@ai-sdk/anthropic";
import { generateText } from "ai";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  return Response.json({ keyPresent: Boolean(process.env.ANTHROPIC_API_KEY) });
}

export async function POST() {
  if (!process.env.ANTHROPIC_API_KEY) {
    return Response.json(
      { ok: false, error: "No key found. Add ANTHROPIC_API_KEY in Replit's Secrets, then try again." },
      { status: 400 },
    );
  }
  try {
    const { text } = await generateText({
      model: anthropic("claude-haiku-4-5"),
      prompt: "Reply with the single word: OK",
    });
    return Response.json({ ok: true, reply: text.trim() });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return Response.json({ ok: false, error: message }, { status: 500 });
  }
}

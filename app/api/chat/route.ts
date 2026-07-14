// The server-side Claude call. Runs on the server, so your API key never
// reaches the browser. The chat UI POSTs the conversation here.
//
// The system prompt is read fresh from data/config.json on every message, so
// when you edit it on the Manage screen, the change takes effect immediately.
import { anthropic } from "@ai-sdk/anthropic";
import {
  streamText,
  convertToModelMessages,
  stepCountIs,
  type UIMessage,
} from "ai";
import { searchKnowledge, lookupInventory } from "@/lib/tools";
import { readConfig } from "@/lib/store";

// We read/write JSON files from disk, so this must run on the Node.js runtime.
export const runtime = "nodejs";
export const maxDuration = 30;

export async function POST(req: Request) {
  if (!process.env.ANTHROPIC_API_KEY) {
    return new Response(
      "Missing ANTHROPIC_API_KEY. Add it in the Manage → Setup tab (it goes in Replit's Secrets).",
      { status: 500 },
    );
  }

  const { messages }: { messages: UIMessage[] } = await req.json();
  const { systemPrompt } = readConfig();

  const result = streamText({
    model: anthropic("claude-haiku-4-5"),
    system: systemPrompt,
    messages: await convertToModelMessages(messages),
    // 👉 EXTRA CREDIT: register new tools here (see lib/tools.ts).
    tools: { searchKnowledge, lookupInventory },
    // Let the assistant call tools and then respond (a few steps per turn).
    stopWhen: stepCountIs(5),
  });

  return result.toUIMessageStreamResponse();
}

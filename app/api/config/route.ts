// GET the system prompt; PUT to save a new one. Backs the "System Prompt" tab.
import { readConfig, writeConfig } from "@/lib/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  return Response.json(readConfig());
}

export async function PUT(req: Request) {
  const body = (await req.json()) as { systemPrompt?: string };
  const systemPrompt = (body.systemPrompt ?? "").trim();
  if (!systemPrompt) {
    return Response.json({ error: "System prompt cannot be empty." }, { status: 400 });
  }
  writeConfig({ systemPrompt });
  return Response.json({ ok: true, systemPrompt });
}

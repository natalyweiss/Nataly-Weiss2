// GET all knowledge entries; POST to create one. Backs the "Knowledge" tab.
import { readKnowledge, writeKnowledge, newId, type KnowledgeEntry } from "@/lib/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  return Response.json(readKnowledge());
}

export async function POST(req: Request) {
  const body = (await req.json()) as { title?: string; content?: string };
  const title = (body.title ?? "").trim();
  const content = (body.content ?? "").trim();
  if (!title || !content) {
    return Response.json({ error: "Title and content are required." }, { status: 400 });
  }
  const entry: KnowledgeEntry = { id: newId(), title, content };
  const entries = readKnowledge();
  entries.push(entry);
  writeKnowledge(entries);
  return Response.json(entry, { status: 201 });
}

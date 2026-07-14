// PUT to edit one knowledge entry; DELETE to remove it.
import { readKnowledge, writeKnowledge } from "@/lib/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const body = (await req.json()) as { title?: string; content?: string };
  const entries = readKnowledge();
  const entry = entries.find((e) => e.id === id);
  if (!entry) {
    return Response.json({ error: "Not found." }, { status: 404 });
  }
  if (typeof body.title === "string") entry.title = body.title.trim();
  if (typeof body.content === "string") entry.content = body.content.trim();
  if (!entry.title || !entry.content) {
    return Response.json({ error: "Title and content are required." }, { status: 400 });
  }
  writeKnowledge(entries);
  return Response.json(entry);
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const entries = readKnowledge().filter((e) => e.id !== id);
  writeKnowledge(entries);
  return Response.json({ ok: true });
}

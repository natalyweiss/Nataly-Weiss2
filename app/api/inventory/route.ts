// GET the inventory table; PUT to save the whole table (columns + rows).
// The Manage screen edits the table in the browser, then saves it all at once —
// which keeps column renames simple.
import { readInventory, writeInventory, newId, type Inventory, type InventoryRow } from "@/lib/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  return Response.json(readInventory());
}

export async function PUT(req: Request) {
  const body = (await req.json()) as Partial<Inventory>;
  const columns = (body.columns ?? [])
    .map((c) => String(c).trim())
    .filter((c) => c.length > 0);
  if (columns.length === 0) {
    return Response.json({ error: "Add at least one column." }, { status: 400 });
  }

  const rows: InventoryRow[] = (body.rows ?? []).map((raw) => {
    const row: InventoryRow = { id: typeof raw.id === "string" && raw.id ? raw.id : newId() };
    for (const col of columns) row[col] = String(raw[col] ?? "");
    return row;
  });

  const inventory: Inventory = { columns, rows };
  writeInventory(inventory);
  return Response.json(inventory);
}

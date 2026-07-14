// The actions your assistant can take ("tools").
//
// Each tool has a description (the AI reads it to decide when to use it), the
// inputs it needs, and what it does. Your assistant has two out of the box:
// one to search its Knowledge, one to look things up in its Inventory.
//
// 👉 EXTRA CREDIT: add your own tool (e.g. a calculator, or an email drafter)
// by copying the shape below, then register it in app/api/chat/route.ts.
import { tool } from "ai";
import { z } from "zod";
import { searchKnowledge as kbSearch, lookupInventory as invLookup } from "@/lib/store";

// TOOL 1 — search the KNOWLEDGE base (the entries you add on the Manage screen).
export const searchKnowledge = tool({
  description:
    "Search the assistant's knowledge base for facts, policies, or answers. Use this for ANY question the user asks that could be answered from what the assistant knows.",
  inputSchema: z.object({
    query: z.string().describe("The topic or question to look up."),
  }),
  execute: async ({ query }) => kbSearch(query),
});

// TOOL 2 — look things up in the INVENTORY table (the rows on the Manage screen).
export const lookupInventory = tool({
  description:
    "Look up items in the assistant's inventory/list (products, services, events, records, etc.). Use this when the user asks what's available, or for details, prices, or categories of specific items.",
  inputSchema: z.object({
    query: z
      .string()
      .describe("A word to search for across the inventory, e.g. a name or category. Leave empty to list everything."),
  }),
  execute: async ({ query }) => invLookup(query ?? ""),
});

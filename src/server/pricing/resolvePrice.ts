// Central pricing resolver — the SINGLE source of truth for retail vs net.
// No UI or query may compute prices on its own; everything calls through here.
//
// Rules:
//  - Public / anonymous viewers always resolve to RETAIL.
//  - Approved agents resolve to NET at their tier (falling back to a tier-less
//    NET row, then never to RETAIL — if no NET price exists the item is not
//    purchasable for that agent).
//  - NET amounts must never be returned for a public viewer. This is enforced
//    here so it cannot leak into public pages.

import type { Audience, AgentTier } from "@/lib/enums";

export type Viewer =
  | { kind: "public" }
  | { kind: "agent"; agentId: string; tier: AgentTier; approved: boolean };

export const PUBLIC_VIEWER: Viewer = { kind: "public" };

/** Minimal shape of a Price row needed to resolve. */
export interface PriceRow {
  audience: string;
  agentTier: string | null;
  amount: number;
  validFrom?: Date | null;
  validTo?: Date | null;
}

/** Which audience a viewer should be served. */
export function audienceFor(viewer: Viewer): Audience {
  return viewer.kind === "agent" && viewer.approved ? "NET" : "RETAIL";
}

function withinWindow(row: PriceRow, date: Date): boolean {
  if (row.validFrom && date < row.validFrom) return false;
  if (row.validTo && date > row.validTo) return false;
  return true;
}

/**
 * Resolve the applicable unit price (integer VND) from a set of price rows for
 * a single product option. Returns null when nothing applies.
 */
export function resolvePrice(
  rows: PriceRow[],
  viewer: Viewer,
  opts: { date?: Date } = {},
): { amount: number; audience: Audience; agentTier: AgentTier | null } | null {
  const date = opts.date ?? new Date();
  const audience = audienceFor(viewer);
  const valid = rows.filter((r) => r.audience === audience && withinWindow(r, date));

  if (audience === "RETAIL") {
    const row = valid[0];
    return row ? { amount: row.amount, audience, agentTier: null } : null;
  }

  // NET: prefer the agent's exact tier, then a tier-less NET row.
  const tier = viewer.kind === "agent" ? viewer.tier : null;
  const exact = valid.find((r) => r.agentTier === tier);
  const fallback = valid.find((r) => r.agentTier == null);
  const row = exact ?? fallback;
  return row
    ? { amount: row.amount, audience, agentTier: (row.agentTier as AgentTier) ?? null }
    : null;
}

/**
 * Lowest "from" price across several options (e.g. for a product card).
 * Each entry is the price rows of one option.
 */
export function resolveFromPrice(
  optionRows: PriceRow[][],
  viewer: Viewer,
  opts: { date?: Date } = {},
): number | null {
  const amounts = optionRows
    .map((rows) => resolvePrice(rows, viewer, opts)?.amount)
    .filter((a): a is number => typeof a === "number");
  return amounts.length ? Math.min(...amounts) : null;
}

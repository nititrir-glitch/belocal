// Cookie-based cart. Lines are stored as a compact JSON array in a cookie so the
// cart is readable during server rendering. Prices are NEVER stored in the
// cookie — they are always re-resolved server-side from the DB via the pricing
// resolver, so a stale or tampered cookie can't change what a customer pays.
import "server-only";
import { cookies } from "next/headers";
import { prisma } from "@/server/db";
import { getViewer } from "@/server/viewer";
import { resolvePrice, type PriceRow } from "@/server/pricing/resolvePrice";

const COOKIE = "cart";
const MAX_QTY = 20;

export interface CartLine {
  productId: string;
  optionId: string;
  date: string; // YYYY-MM-DD
  qty: number;
}

export function lineKey(l: Pick<CartLine, "productId" | "optionId" | "date">): string {
  return `${l.productId}:${l.optionId}:${l.date}`;
}

export async function readCart(): Promise<CartLine[]> {
  const raw = (await cookies()).get(COOKIE)?.value;
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (l): l is CartLine =>
        l && typeof l.productId === "string" && typeof l.optionId === "string" &&
        typeof l.date === "string" && typeof l.qty === "number",
    );
  } catch {
    return [];
  }
}

export async function writeCart(lines: CartLine[]): Promise<void> {
  const store = await cookies();
  if (lines.length === 0) {
    store.delete(COOKIE);
    return;
  }
  store.set(COOKIE, JSON.stringify(lines), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7, // 7 days
  });
}

/** Add (or increment) a line, clamping quantity. */
export async function addLine(line: CartLine): Promise<void> {
  const lines = await readCart();
  const key = lineKey(line);
  const existing = lines.find((l) => lineKey(l) === key);
  if (existing) {
    existing.qty = Math.min(MAX_QTY, existing.qty + line.qty);
  } else {
    lines.push({ ...line, qty: Math.min(MAX_QTY, Math.max(1, line.qty)) });
  }
  await writeCart(lines);
}

export async function updateLineQty(key: string, qty: number): Promise<void> {
  let lines = await readCart();
  if (qty <= 0) {
    lines = lines.filter((l) => lineKey(l) !== key);
  } else {
    const l = lines.find((x) => lineKey(x) === key);
    if (l) l.qty = Math.min(MAX_QTY, qty);
  }
  await writeCart(lines);
}

export async function removeLine(key: string): Promise<void> {
  const lines = (await readCart()).filter((l) => lineKey(l) !== key);
  await writeCart(lines);
}

export async function clearCart(): Promise<void> {
  await writeCart([]);
}

export interface DetailedLine {
  key: string;
  productId: string;
  productSlug: string;
  productTitle: string;
  cityName: string;
  optionId: string;
  optionName: string;
  date: string;
  qty: number;
  unitPrice: number;
  audience: string;
  agentTier: string | null;
  lineTotal: number;
  image?: string;
}

export interface DetailedCart {
  lines: DetailedLine[];
  subtotal: number;
  total: number;
  itemCount: number;
}

/**
 * Resolve cart lines against the DB and current pricing viewer. Drops lines for
 * products/options that no longer exist. Prices reflect the viewer (RETAIL/NET).
 */
export async function getDetailedCart(): Promise<DetailedCart> {
  const lines = await readCart();
  const viewer = await getViewer();
  if (lines.length === 0) return { lines: [], subtotal: 0, total: 0, itemCount: 0 };

  const productIds = [...new Set(lines.map((l) => l.productId))];
  const products = await prisma.product.findMany({
    where: { id: { in: productIds } },
    include: {
      city: true,
      media: { orderBy: { sortOrder: "asc" }, take: 1 },
      options: { include: { prices: true } },
    },
  });
  const byId = new Map(products.map((p) => [p.id, p]));

  const detailed: DetailedLine[] = [];
  for (const l of lines) {
    const product = byId.get(l.productId);
    const option = product?.options.find((o) => o.id === l.optionId);
    if (!product || !option) continue;
    const resolved = resolvePrice(option.prices as PriceRow[], viewer, { date: new Date(l.date) });
    if (!resolved) continue;
    detailed.push({
      key: lineKey(l),
      productId: product.id,
      productSlug: product.slug,
      productTitle: product.title,
      cityName: product.city.name,
      optionId: option.id,
      optionName: option.name,
      date: l.date,
      qty: l.qty,
      unitPrice: resolved.amount,
      audience: resolved.audience,
      agentTier: resolved.agentTier,
      lineTotal: resolved.amount * l.qty,
      image: product.media[0]?.url,
    });
  }

  const subtotal = detailed.reduce((s, l) => s + l.lineTotal, 0);
  const itemCount = detailed.reduce((s, l) => s + l.qty, 0);
  return { lines: detailed, subtotal, total: subtotal, itemCount };
}

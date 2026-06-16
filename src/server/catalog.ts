// Catalog read layer. Server-only queries for the public storefront.
import "server-only";
import { prisma } from "@/server/db";
import { resolveFromPrice, type Viewer, type PriceRow } from "@/server/pricing/resolvePrice";

const productInclude = {
  city: true,
  category: true,
  media: { orderBy: { sortOrder: "asc" } },
  options: { orderBy: { sortOrder: "asc" }, include: { prices: true } },
} as const;

export async function getCities() {
  return prisma.city.findMany({
    where: { isPublished: true },
    orderBy: { sortOrder: "asc" },
  });
}

export async function getCategories() {
  return prisma.category.findMany({ orderBy: { sortOrder: "asc" } });
}

export async function getCityBySlug(slug: string) {
  return prisma.city.findUnique({ where: { slug } });
}

export async function getCategoryBySlug(slug: string) {
  return prisma.category.findUnique({ where: { slug } });
}

export async function getProductBySlug(slug: string) {
  return prisma.product.findUnique({ where: { slug }, include: productInclude });
}

export async function getPublishedProducts(opts: { cityId?: string; categoryId?: string; take?: number } = {}) {
  return prisma.product.findMany({
    where: {
      status: "PUBLISHED",
      ...(opts.cityId ? { cityId: opts.cityId } : {}),
      ...(opts.categoryId ? { categoryId: opts.categoryId } : {}),
    },
    include: productInclude,
    orderBy: { createdAt: "asc" },
    take: opts.take,
  });
}

export type CatalogProduct = Awaited<ReturnType<typeof getPublishedProducts>>[number];

/** Compute the "from" price for a product given the viewer (RETAIL or NET). */
export function productFromPrice(product: CatalogProduct, viewer: Viewer): number | null {
  const optionRows: PriceRow[][] = product.options.map((o) => o.prices as PriceRow[]);
  return resolveFromPrice(optionRows, viewer);
}

/** Count of distinct product categories available in a city (for city cards). */
export async function getCityProductCounts() {
  const grouped = await prisma.product.groupBy({
    by: ["cityId"],
    where: { status: "PUBLISHED" },
    _count: { _all: true },
  });
  return new Map(grouped.map((g) => [g.cityId, g._count._all]));
}

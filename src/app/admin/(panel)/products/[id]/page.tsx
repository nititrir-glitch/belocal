import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/server/db";
import { ProductForm, type ProductFormInitial } from "@/components/admin/product-form";

function priceAt(prices: { audience: string; agentTier: string | null; amount: number }[], tier: string | null) {
  const p = prices.find((x) => x.audience === "NET" && x.agentTier === tier);
  return p ? String(p.amount) : "";
}

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [product, cities, categories, slot] = await Promise.all([
    prisma.product.findUnique({
      where: { id },
      include: {
        media: { orderBy: { sortOrder: "asc" } },
        options: { orderBy: { sortOrder: "asc" }, include: { prices: true } },
      },
    }),
    prisma.city.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, name: true } }),
    prisma.category.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, name: true } }),
    prisma.availabilitySlot.findFirst({ where: { productId: id }, orderBy: { date: "desc" } }),
  ]);
  if (!product) notFound();

  const initial: ProductFormInitial = {
    id: product.id,
    title: product.title,
    slug: product.slug,
    cityId: product.cityId,
    categoryId: product.categoryId,
    type: product.type,
    summary: product.summary ?? "",
    descriptionRich: product.descriptionRich ?? "",
    durationMins: product.durationMins ? String(product.durationMins) : "",
    status: product.status,
    capacity: slot ? String(slot.capacity) : "20",
    images: product.media.map((m) => m.url),
    options: product.options.map((o) => {
      const retail = o.prices.find((p) => p.audience === "RETAIL");
      return {
        id: o.id,
        name: o.name,
        retail: retail ? String(retail.amount) : "",
        netStandard: priceAt(o.prices, "STANDARD"),
        netGold: priceAt(o.prices, "GOLD"),
        netPlatinum: priceAt(o.prices, "PLATINUM"),
      };
    }),
  };

  return (
    <div>
      <Link href="/admin/products" className="text-sm text-gray-500 hover:text-brand-dark">
        ← Products
      </Link>
      <h1 className="mb-6 mt-2 text-2xl font-bold text-gray-900">Edit product</h1>
      <ProductForm initial={initial} cities={cities} categories={categories} />
    </div>
  );
}

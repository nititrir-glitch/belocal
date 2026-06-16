import Link from "next/link";
import { prisma } from "@/server/db";
import { ProductForm, type ProductFormInitial } from "@/components/admin/product-form";

export default async function NewProductPage() {
  const [cities, categories] = await Promise.all([
    prisma.city.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, name: true } }),
    prisma.category.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, name: true } }),
  ]);

  const initial: ProductFormInitial = {
    title: "",
    slug: "",
    cityId: "",
    categoryId: "",
    type: "TOUR",
    summary: "",
    descriptionRich: "",
    durationMins: "",
    status: "DRAFT",
    capacity: "20",
    images: [],
    options: [{ name: "", retail: "", netStandard: "", netGold: "", netPlatinum: "" }],
  };

  return (
    <div>
      <Link href="/admin/products" className="text-sm text-gray-500 hover:text-brand-dark">
        ← Products
      </Link>
      <h1 className="mb-6 mt-2 text-2xl font-bold text-gray-900">New product</h1>
      <ProductForm initial={initial} cities={cities} categories={categories} />
    </div>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getCategories,
  getCategoryBySlug,
  getCityBySlug,
  getPublishedProducts,
  productFromPrice,
} from "@/server/catalog";
import { getViewer } from "@/server/viewer";
import { ProductCard } from "@/components/product-card";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ city: string; category: string }>;
}): Promise<Metadata> {
  const { city: citySlug, category: catSlug } = await params;
  const [city, category] = await Promise.all([getCityBySlug(citySlug), getCategoryBySlug(catSlug)]);
  if (!city || !category) return {};
  return {
    title: `${category.name} in ${city.name}`,
    description: `Book ${category.name.toLowerCase()} in ${city.name}, Vietnam.`,
    alternates: { canonical: `/${city.slug}/${category.slug}` },
  };
}

export default async function CityCategoryPage({
  params,
}: {
  params: Promise<{ city: string; category: string }>;
}) {
  const { city: citySlug, category: catSlug } = await params;
  const [city, category] = await Promise.all([getCityBySlug(citySlug), getCategoryBySlug(catSlug)]);
  if (!city || !category) notFound();

  const [categories, products, viewer] = await Promise.all([
    getCategories(),
    getPublishedProducts({ cityId: city.id, categoryId: category.id }),
    getViewer(),
  ]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <nav className="text-sm text-gray-500">
        <Link href="/" className="hover:text-brand-dark">
          Home
        </Link>{" "}
        /{" "}
        <Link href={`/${city.slug}`} className="hover:text-brand-dark">
          {city.name}
        </Link>{" "}
        / <span className="text-gray-700">{category.name}</span>
      </nav>

      <h1 className="mt-2 text-3xl font-bold text-gray-900">
        {category.name} in {city.name}
      </h1>

      {/* Sibling categories */}
      <div className="mt-6 flex flex-wrap gap-2">
        {categories.map((cat) => (
          <Link
            key={cat.id}
            href={`/${city.slug}/${cat.slug}`}
            className={
              cat.id === category.id
                ? "rounded-full bg-brand px-4 py-1.5 text-sm font-medium text-white"
                : "rounded-full border border-gray-200 px-4 py-1.5 text-sm font-medium text-gray-700 hover:border-accent hover:bg-accent-soft"
            }
          >
            {cat.name}
          </Link>
        ))}
      </div>

      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {products.map((p) => (
          <ProductCard key={p.id} product={p} fromPrice={productFromPrice(p, viewer)} />
        ))}
      </div>
      {products.length === 0 && (
        <p className="mt-8 text-gray-500">
          No {category.name.toLowerCase()} in {city.name} yet.
        </p>
      )}
    </div>
  );
}

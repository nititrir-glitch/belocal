import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getCities,
  getCategories,
  getCityBySlug,
  getPublishedProducts,
  productFromPrice,
} from "@/server/catalog";
import { getViewer } from "@/server/viewer";
import { ProductCard } from "@/components/product-card";

export async function generateStaticParams() {
  const cities = await getCities();
  return cities.map((c) => ({ city: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ city: string }>;
}): Promise<Metadata> {
  const { city: slug } = await params;
  const city = await getCityBySlug(slug);
  if (!city) return {};
  return {
    title: `${city.name} — Tours, Attractions & Transport`,
    description: city.description ?? undefined,
    alternates: { canonical: `/${city.slug}` },
  };
}

export default async function CityPage({ params }: { params: Promise<{ city: string }> }) {
  const { city: slug } = await params;
  const city = await getCityBySlug(slug);
  if (!city) notFound();

  const [categories, products, viewer] = await Promise.all([
    getCategories(),
    getPublishedProducts({ cityId: city.id }),
    getViewer(),
  ]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <nav className="text-sm text-gray-500">
        <Link href="/" className="hover:text-brand-dark">
          Home
        </Link>{" "}
        / <span className="text-gray-700">{city.name}</span>
      </nav>

      <h1 className="mt-2 text-3xl font-bold text-gray-900">Things to do in {city.name}</h1>
      {city.description && <p className="mt-2 max-w-2xl text-gray-600">{city.description}</p>}

      {/* Category filter */}
      <div className="mt-6 flex flex-wrap gap-2">
        {categories.map((cat) => (
          <Link
            key={cat.id}
            href={`/${city.slug}/${cat.slug}`}
            className="rounded-full border border-gray-200 px-4 py-1.5 text-sm font-medium text-gray-700 hover:border-accent hover:bg-accent-soft"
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
        <p className="mt-8 text-gray-500">No experiences published for {city.name} yet.</p>
      )}
    </div>
  );
}

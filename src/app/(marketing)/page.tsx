import Image from "next/image";
import Link from "next/link";
import { getCities, getCategories, getPublishedProducts, productFromPrice } from "@/server/catalog";
import { getViewer } from "@/server/viewer";
import { ProductCard } from "@/components/product-card";

export default async function HomePage() {
  const [cities, categories, featured, viewer] = await Promise.all([
    getCities(),
    getCategories(),
    getPublishedProducts({ take: 6 }),
    getViewer(),
  ]);

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gray-900 text-white">
        <Image
          src="https://images.unsplash.com/photo-1528127269322-539801943592?w=1600&q=80"
          alt="Halong Bay, Vietnam"
          fill
          priority
          className="object-cover opacity-50"
        />
        <div className="relative mx-auto max-w-6xl px-4 py-24">
          <h1 className="max-w-2xl text-4xl font-bold tracking-tight sm:text-5xl">
            Discover Vietnam, one city at a time
          </h1>
          <p className="mt-4 max-w-xl text-lg text-gray-100">
            Hand-picked tours, attractions, transport and experiences — booked instantly, paid
            securely.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            {cities.map((c) => (
              <Link
                key={c.id}
                href={`/${c.slug}`}
                className="rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-gray-900 hover:bg-accent-soft"
              >
                Explore {c.name}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="mx-auto max-w-6xl px-4 py-12">
        <h2 className="text-xl font-bold text-gray-900">Browse by category</h2>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/${cities[0]?.slug ?? "hanoi"}/${cat.slug}`}
              className="rounded-xl border border-gray-200 bg-white p-5 text-center font-semibold text-gray-800 transition hover:border-accent hover:bg-accent-soft"
            >
              {cat.name}
            </Link>
          ))}
        </div>
      </section>

      {/* Cities */}
      <section className="mx-auto max-w-6xl px-4 pb-4">
        <h2 className="text-xl font-bold text-gray-900">Destinations</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {cities.map((c) => (
            <Link
              key={c.id}
              href={`/${c.slug}`}
              className="group relative overflow-hidden rounded-2xl"
            >
              <div className="relative aspect-[16/9] bg-gray-100">
                {c.heroImage && (
                  <Image
                    src={c.heroImage}
                    alt={c.name}
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-cover transition duration-300 group-hover:scale-105"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
              </div>
              <div className="absolute bottom-0 p-5 text-white">
                <h3 className="text-2xl font-bold">{c.name}</h3>
                <p className="mt-1 line-clamp-2 max-w-md text-sm text-gray-200">{c.description}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured products */}
      <section className="mx-auto max-w-6xl px-4 py-12">
        <h2 className="text-xl font-bold text-gray-900">Popular experiences</h2>
        <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((p) => (
            <ProductCard key={p.id} product={p} fromPrice={productFromPrice(p, viewer)} />
          ))}
        </div>
      </section>
    </div>
  );
}

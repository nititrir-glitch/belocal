import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProductBySlug } from "@/server/catalog";
import { getViewer } from "@/server/viewer";
import { resolvePrice, type PriceRow } from "@/server/pricing/resolvePrice";
import { AddToCartForm } from "@/components/add-to-cart-form";
import { BookingCta } from "@/components/booking-cta";
import { LogoMark } from "@/components/logo";
import { COMMERCE_ENABLED } from "@/lib/config";

function formatDuration(mins?: number | null): string | null {
  if (!mins) return null;
  if (mins < 60) return `${mins} min`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m ? `${h}h ${m}m` : `${h}h`;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return {};
  return {
    title: product.title,
    description: product.summary ?? undefined,
    alternates: { canonical: `/products/${product.slug}` },
    openGraph: {
      title: product.title,
      description: product.summary ?? undefined,
      images: product.media[0]?.url ? [product.media[0].url] : undefined,
    },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product || product.status !== "PUBLISHED") notFound();

  const viewer = await getViewer();
  const options = product.options.map((o) => ({
    ...o,
    resolved: resolvePrice(o.prices as PriceRow[], viewer),
  }));
  const fromPrice = options
    .map((o) => o.resolved?.amount)
    .filter((a): a is number => typeof a === "number")
    .sort((a, b) => a - b)[0];

  const duration = formatDuration(product.durationMins);
  const image = product.media[0]?.url;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    description: product.summary ?? undefined,
    image: image ? [image] : undefined,
    category: product.category.name,
    offers:
      fromPrice != null
        ? {
            "@type": "Offer",
            priceCurrency: "VND",
            price: fromPrice,
            availability: "https://schema.org/InStock",
          }
        : undefined,
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <nav className="text-sm text-gray-500">
        <Link href="/" className="hover:text-brand-dark">
          Home
        </Link>{" "}
        /{" "}
        <Link href={`/${product.city.slug}`} className="hover:text-brand-dark">
          {product.city.name}
        </Link>{" "}
        /{" "}
        <Link href={`/${product.city.slug}/${product.category.slug}`} className="hover:text-brand-dark">
          {product.category.name}
        </Link>
      </nav>

      <div className="mt-4 grid gap-8 lg:grid-cols-2">
        <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-accent-soft">
          {image ? (
            <Image src={image} alt={product.title} fill priority className="object-cover" sizes="(max-width: 1024px) 100vw, 50vw" />
          ) : (
            <div className="flex h-full items-center justify-center">
              <LogoMark className="h-20 w-20 opacity-40" />
            </div>
          )}
        </div>

        <div>
          <div className="flex flex-wrap gap-2 text-xs">
            <span className="rounded-full bg-accent-soft px-2.5 py-1 font-medium text-brand-dark">
              {product.city.name}
            </span>
            <span className="rounded-full bg-gray-100 px-2.5 py-1 font-medium text-gray-700">
              {product.category.name}
            </span>
            {duration && (
              <span className="rounded-full bg-gray-100 px-2.5 py-1 font-medium text-gray-700">
                {duration}
              </span>
            )}
          </div>

          <h1 className="mt-3 text-3xl font-bold text-gray-900">{product.title}</h1>
          {product.summary && <p className="mt-2 text-gray-600">{product.summary}</p>}

          {/* Options & booking */}
          <div className="mt-6 rounded-xl border border-gray-200 p-4">
            {COMMERCE_ENABLED ? (
              <AddToCartForm
                productId={product.id}
                fromPrice={fromPrice}
                options={options.map((o) => ({
                  id: o.id,
                  name: o.name,
                  amount: o.resolved?.amount ?? null,
                }))}
              />
            ) : (
              <BookingCta
                options={options.map((o) => ({ name: o.name, amount: o.resolved?.amount ?? null }))}
              />
            )}
          </div>
        </div>
      </div>

      {product.descriptionRich && (
        <div className="mt-10 max-w-2xl">
          <h2 className="text-lg font-bold text-gray-900">About this experience</h2>
          <p className="mt-3 whitespace-pre-line text-gray-700">{product.descriptionRich}</p>
        </div>
      )}
    </div>
  );
}

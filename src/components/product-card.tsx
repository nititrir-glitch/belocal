import Image from "next/image";
import Link from "next/link";
import { formatVnd } from "@/lib/money";
import { LogoMark } from "@/components/logo";
import type { CatalogProduct } from "@/server/catalog";

export function ProductCard({
  product,
  fromPrice,
}: {
  product: CatalogProduct;
  fromPrice: number | null;
}) {
  const image = product.media[0]?.url;
  return (
    <Link
      href={`/products/${product.slug}`}
      className="group flex flex-col overflow-hidden rounded-xl border border-gray-200 bg-white transition hover:shadow-md"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-accent-soft">
        {image ? (
          <Image
            src={image}
            alt={product.media[0]?.alt ?? product.title}
            fill
            sizes="(max-width: 768px) 100vw, 33vw"
            className="object-cover transition duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <LogoMark className="h-14 w-14 opacity-40" />
          </div>
        )}
        <span className="absolute left-2 top-2 rounded-full bg-white/90 px-2 py-0.5 text-xs font-medium text-gray-700">
          {product.category.name}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <div className="text-xs font-medium uppercase tracking-wide text-accent-strong">
          {product.city.name}
        </div>
        <h3 className="mt-1 line-clamp-2 font-semibold text-gray-900 group-hover:text-brand-dark">
          {product.title}
        </h3>
        <p className="mt-1 line-clamp-2 text-sm text-gray-500">{product.summary}</p>
        <div className="mt-3 flex items-end justify-between pt-2">
          <div>
            <div className="text-xs text-gray-400">From</div>
            <div className="text-lg font-bold text-gray-900">
              {fromPrice != null ? formatVnd(fromPrice) : "—"}
            </div>
          </div>
          <span className="text-sm font-medium text-accent-strong group-hover:underline">View →</span>
        </div>
      </div>
    </Link>
  );
}

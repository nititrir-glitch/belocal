import Link from "next/link";
import { getCities, getCategories } from "@/server/catalog";
import { LogoMark } from "@/components/logo";
import { COMMERCE_ENABLED } from "@/lib/config";

export async function SiteHeader() {
  const [cities, categories] = await Promise.all([getCities(), getCategories()]);

  return (
    <header className="sticky top-0 z-40 border-b border-gray-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center gap-6 px-4 py-3">
        <Link href="/" className="flex shrink-0 items-center gap-2">
          <LogoMark className="h-9 w-9" />
          <span className="flex flex-col leading-none">
            <span className="font-serif text-xl font-medium tracking-tight text-brand-dark">
              belocal
            </span>
            <span className="text-[9px] font-semibold tracking-[0.3em] text-accent-strong">
              VIETNAM
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {cities.map((c) => (
            <Link
              key={c.id}
              href={`/${c.slug}`}
              className="rounded-md px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
            >
              {c.name}
            </Link>
          ))}
          <span className="mx-1 h-5 w-px bg-gray-200" />
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/${cities[0]?.slug ?? "hanoi"}/${cat.slug}`}
              className="rounded-md px-3 py-2 text-sm font-medium text-gray-500 hover:bg-gray-100"
            >
              {cat.name}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <Link
            href="/contact"
            className="hidden rounded-md px-3 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 sm:inline-block"
          >
            Contact
          </Link>
          <Link
            href="/agent"
            className="rounded-md px-3 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100"
          >
            Agent login
          </Link>
          {COMMERCE_ENABLED ? (
            <Link
              href="/cart"
              className="rounded-md bg-brand px-3 py-2 text-sm font-semibold text-white hover:bg-brand-dark"
            >
              Cart
            </Link>
          ) : (
            <Link
              href="/contact"
              className="rounded-md bg-brand px-3 py-2 text-sm font-semibold text-white hover:bg-brand-dark"
            >
              Book now
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}

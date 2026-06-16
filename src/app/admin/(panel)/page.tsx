import Link from "next/link";
import { prisma } from "@/server/db";

export default async function AdminDashboard() {
  const [products, published, cities, categories, orders] = await Promise.all([
    prisma.product.count(),
    prisma.product.count({ where: { status: "PUBLISHED" } }),
    prisma.city.count(),
    prisma.category.count(),
    prisma.order.count(),
  ]);

  const stats = [
    { label: "Products", value: products, sub: `${published} published`, href: "/admin/products" },
    { label: "Cities", value: cities, href: "/admin/cities" },
    { label: "Categories", value: categories, href: "/admin/categories" },
    { label: "Orders", value: orders },
  ];

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <Link
          href="/admin/products/new"
          className="rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-dark"
        >
          + New product
        </Link>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => {
          const card = (
            <div className="rounded-xl border border-gray-200 bg-white p-5">
              <div className="text-sm text-gray-500">{s.label}</div>
              <div className="mt-1 text-3xl font-bold text-brand-dark">{s.value}</div>
              {s.sub && <div className="mt-1 text-xs text-gray-400">{s.sub}</div>}
            </div>
          );
          return s.href ? (
            <Link key={s.label} href={s.href} className="transition hover:opacity-80">
              {card}
            </Link>
          ) : (
            <div key={s.label}>{card}</div>
          );
        })}
      </div>

      <p className="mt-8 text-sm text-gray-500">
        Manage your catalog from the left. Start by{" "}
        <Link href="/admin/products" className="font-medium text-brand underline">
          editing products
        </Link>
        .
      </p>
    </div>
  );
}

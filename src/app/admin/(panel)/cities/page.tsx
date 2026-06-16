import { prisma } from "@/server/db";
import { createCityAction, updateCityAction, deleteCityAction } from "./actions";

export default async function AdminCitiesPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const [cities, { error }, counts] = await Promise.all([
    prisma.city.findMany({ orderBy: { sortOrder: "asc" } }),
    searchParams,
    prisma.product.groupBy({ by: ["cityId"], _count: { _all: true } }),
  ]);
  const countByCity = new Map(counts.map((c) => [c.cityId, c._count._all]));

  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-bold text-gray-900">Cities</h1>
      {error && (
        <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Existing */}
      <div className="mt-6 space-y-3">
        {cities.map((c) => (
          <form
            key={c.id}
            action={updateCityAction}
            className="flex flex-wrap items-end gap-3 rounded-xl border border-gray-200 bg-white p-4"
          >
            <input type="hidden" name="id" value={c.id} />
            <div className="grow">
              <label className="block text-xs font-medium text-gray-500">Name</label>
              <input name="name" defaultValue={c.name} className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" />
            </div>
            <div className="w-20">
              <label className="block text-xs font-medium text-gray-500">Order</label>
              <input name="sortOrder" type="number" defaultValue={c.sortOrder} className="mt-1 w-full rounded-lg border border-gray-300 px-2 py-2 text-sm" />
            </div>
            <label className="flex items-center gap-1.5 pb-2 text-sm text-gray-600">
              <input type="checkbox" name="isPublished" defaultChecked={c.isPublished} />
              Published
            </label>
            <div className="w-full">
              <label className="block text-xs font-medium text-gray-500">Hero image URL</label>
              <input name="heroImage" defaultValue={c.heroImage ?? ""} className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" />
            </div>
            <div className="w-full">
              <label className="block text-xs font-medium text-gray-500">Description</label>
              <textarea name="description" defaultValue={c.description ?? ""} rows={2} className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" />
            </div>
            <div className="flex items-center gap-3">
              <button className="rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-dark">
                Save
              </button>
              <span className="text-xs text-gray-400">/{c.slug} · {countByCity.get(c.id) ?? 0} products</span>
            </div>
            <button
              formAction={deleteCityAction}
              className="ml-auto rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-500 hover:border-red-300 hover:text-red-600"
            >
              Delete
            </button>
          </form>
        ))}
      </div>

      {/* Add new */}
      <form action={createCityAction} className="mt-6 rounded-xl border border-dashed border-gray-300 bg-white p-4">
        <h2 className="font-semibold text-gray-900">Add a city</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <input name="name" required placeholder="City name (e.g. Da Nang)" className="rounded-lg border border-gray-300 px-3 py-2 text-sm" />
          <input name="slug" placeholder="slug (optional — auto from name)" className="rounded-lg border border-gray-300 px-3 py-2 text-sm" />
          <input name="heroImage" placeholder="Hero image URL (optional)" className="rounded-lg border border-gray-300 px-3 py-2 text-sm sm:col-span-2" />
          <textarea name="description" placeholder="Short description (optional)" rows={2} className="rounded-lg border border-gray-300 px-3 py-2 text-sm sm:col-span-2" />
        </div>
        <button className="mt-3 rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-dark">
          Add city
        </button>
      </form>
    </div>
  );
}

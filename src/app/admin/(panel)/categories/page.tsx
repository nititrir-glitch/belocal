import { prisma } from "@/server/db";
import { CATEGORY_KINDS, CATEGORY_KIND_LABELS } from "@/lib/enums";
import { createCategoryAction, updateCategoryAction, deleteCategoryAction } from "./actions";

export default async function AdminCategoriesPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const [categories, { error }, counts] = await Promise.all([
    prisma.category.findMany({ orderBy: { sortOrder: "asc" } }),
    searchParams,
    prisma.product.groupBy({ by: ["categoryId"], _count: { _all: true } }),
  ]);
  const countByCat = new Map(counts.map((c) => [c.categoryId, c._count._all]));

  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-bold text-gray-900">Categories</h1>
      {error && (
        <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="mt-6 space-y-3">
        {categories.map((c) => (
          <form
            key={c.id}
            action={updateCategoryAction}
            className="flex flex-wrap items-end gap-3 rounded-xl border border-gray-200 bg-white p-4"
          >
            <input type="hidden" name="id" value={c.id} />
            <div className="grow">
              <label className="block text-xs font-medium text-gray-500">Name</label>
              <input name="name" defaultValue={c.name} className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500">Kind</label>
              <select name="kind" defaultValue={c.kind} className="mt-1 rounded-lg border border-gray-300 px-3 py-2 text-sm">
                {CATEGORY_KINDS.map((k) => (
                  <option key={k} value={k}>
                    {CATEGORY_KIND_LABELS[k]}
                  </option>
                ))}
              </select>
            </div>
            <div className="w-20">
              <label className="block text-xs font-medium text-gray-500">Order</label>
              <input name="sortOrder" type="number" defaultValue={c.sortOrder} className="mt-1 w-full rounded-lg border border-gray-300 px-2 py-2 text-sm" />
            </div>
            <button className="rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-dark">
              Save
            </button>
            <span className="pb-2 text-xs text-gray-400">/{c.slug} · {countByCat.get(c.id) ?? 0} products</span>
            <button
              formAction={deleteCategoryAction}
              className="ml-auto rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-500 hover:border-red-300 hover:text-red-600"
            >
              Delete
            </button>
          </form>
        ))}
      </div>

      <form action={createCategoryAction} className="mt-6 rounded-xl border border-dashed border-gray-300 bg-white p-4">
        <h2 className="font-semibold text-gray-900">Add a category</h2>
        <div className="mt-3 flex flex-wrap gap-3">
          <input name="name" required placeholder="Category name" className="grow rounded-lg border border-gray-300 px-3 py-2 text-sm" />
          <select name="kind" defaultValue="THINGS_TO_DO" className="rounded-lg border border-gray-300 px-3 py-2 text-sm">
            {CATEGORY_KINDS.map((k) => (
              <option key={k} value={k}>
                {CATEGORY_KIND_LABELS[k]}
              </option>
            ))}
          </select>
          <button className="rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-dark">
            Add category
          </button>
        </div>
      </form>
    </div>
  );
}

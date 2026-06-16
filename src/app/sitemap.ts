import type { MetadataRoute } from "next";
import { getCities, getCategories, getPublishedProducts } from "@/server/catalog";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const [cities, categories, products] = await Promise.all([
    getCities(),
    getCategories(),
    getPublishedProducts(),
  ]);

  const entries: MetadataRoute.Sitemap = [
    { url: base, priority: 1 },
    { url: `${base}/contact`, priority: 0.5 },
  ];

  for (const city of cities) {
    entries.push({ url: `${base}/${city.slug}`, priority: 0.8 });
    for (const cat of categories) {
      entries.push({ url: `${base}/${city.slug}/${cat.slug}`, priority: 0.6 });
    }
  }
  for (const p of products) {
    entries.push({ url: `${base}/products/${p.slug}`, lastModified: p.updatedAt, priority: 0.7 });
  }

  return entries;
}

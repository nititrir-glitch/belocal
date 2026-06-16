// Set a product's photo by SKU (or slug). Usage:
//   npx tsx prisma/set-image.ts <sku-or-slug> <imageUrl>
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const [key, url] = process.argv.slice(2);
  if (!key || !url) {
    console.error("Usage: tsx prisma/set-image.ts <sku-or-slug> <imageUrl>");
    process.exit(1);
  }

  // Try slug first, then match by attributes.sku (Json filtered in JS for SQLite).
  let product = await prisma.product.findUnique({ where: { slug: key } });
  if (!product) {
    const all = await prisma.product.findMany();
    product =
      all.find((p) => (p.attributes as { sku?: string } | null)?.sku === key) ?? null;
  }
  if (!product) {
    console.error(`No product found for "${key}"`);
    process.exit(1);
  }

  await prisma.productMedia.deleteMany({ where: { productId: product.id } });
  await prisma.productMedia.create({
    data: { productId: product.id, url, alt: product.title, sortOrder: 0 },
  });
  console.log(`✓ Set photo for ${product.title}`);
  await prisma.$disconnect();
}

main().catch(async (e) => {
  console.error(e);
  await prisma.$disconnect();
  process.exit(1);
});

// Import Da Nang products from prisma/data/danang.json (generated from the
// client's master sheet). Idempotent: upserts by product slug. Selling price
// becomes the public RETAIL price. Run: npx tsx prisma/import-danang.ts
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

interface Item {
  sku: string;
  title: string;
  summary: string | null;
  description: string | null;
  price: number | null;
  slug: string;
  citySlug: string;
  categorySlug: string;
  type: string;
  status: string;
  image: string | null;
}

function genSlots(productId: string, capacity = 20, days = 60) {
  const now = new Date();
  const startUtc = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  return Array.from({ length: days }, (_, i) => ({
    productId,
    date: new Date(startUtc + i * 86_400_000),
    capacity,
    booked: 0,
    status: "OPEN",
  }));
}

async function main() {
  const items: Item[] = JSON.parse(
    readFileSync(join(process.cwd(), "prisma", "data", "danang.json"), "utf8"),
  );

  const city = await prisma.city.upsert({
    where: { slug: "da-nang" },
    update: {},
    create: {
      slug: "da-nang",
      name: "Da Nang",
      heroImage: "https://images.unsplash.com/photo-1565967511849-76a60a516170?w=1600&q=80",
      description:
        "Central Vietnam's beach city — gateway to the Golden Bridge at Ba Na Hills, the UNESCO town of Hoi An, and the imperial city of Hue.",
      sortOrder: 3,
    },
  });

  const categories = await prisma.category.findMany();
  const catId = new Map(categories.map((c) => [c.slug, c.id]));

  let created = 0;
  let updated = 0;
  for (const it of items) {
    const categoryId = catId.get(it.categorySlug);
    if (!categoryId) {
      console.warn(`! skip ${it.sku}: unknown category ${it.categorySlug}`);
      continue;
    }
    const data = {
      slug: it.slug,
      title: it.title,
      cityId: city.id,
      categoryId,
      type: it.type,
      summary: it.summary,
      descriptionRich: it.description,
      status: it.status,
      currency: "VND",
      attributes: { sku: it.sku },
    };

    const existing = await prisma.product.findUnique({ where: { slug: it.slug } });
    let productId: string;
    if (existing) {
      await prisma.product.update({ where: { id: existing.id }, data });
      await prisma.productOption.deleteMany({ where: { productId: existing.id } });
      productId = existing.id;
      updated++;
    } else {
      const p = await prisma.product.create({ data });
      productId = p.id;
      created++;
    }

    // Photo (replace wholesale).
    await prisma.productMedia.deleteMany({ where: { productId } });
    if (it.image) {
      await prisma.productMedia.create({
        data: { productId, url: it.image, alt: it.title, sortOrder: 0 },
      });
    }

    await prisma.productOption.create({
      data: {
        productId,
        name: "Standard",
        sortOrder: 0,
        prices:
          it.price != null
            ? { create: [{ audience: "RETAIL", agentTier: null, amount: it.price, currency: "VND" }] }
            : undefined,
      },
    });

    const slots = await prisma.availabilitySlot.count({ where: { productId } });
    if (slots === 0) await prisma.availabilitySlot.createMany({ data: genSlots(productId) });
  }

  console.log(`✓ Da Nang import: ${created} created, ${updated} updated (${items.length} total).`);
  await prisma.$disconnect();
}

main().catch(async (e) => {
  console.error(e);
  await prisma.$disconnect();
  process.exit(1);
});

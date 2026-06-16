// Production setup: creates the 4 categories and one admin login. No demo
// products — real catalog data is loaded by the per-city importers
// (e.g. import-danang.ts). Idempotent. Run: npx tsx prisma/seed-prod.ts
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const ADMIN_EMAIL = process.env.ADMIN_EMAIL ?? "travel.belocal@gmail.com";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD ?? "BeLocalAdmin2026!";

const CATEGORIES = [
  { slug: "tours", name: "Tours", kind: "TOURS", sortOrder: 1 },
  { slug: "attractions", name: "Attractions", kind: "ATTRACTIONS", sortOrder: 2 },
  { slug: "things-to-do", name: "Things to do", kind: "THINGS_TO_DO", sortOrder: 3 },
  { slug: "transportation", name: "Transportation", kind: "TRANSPORTATION", sortOrder: 4 },
];

async function main() {
  for (const c of CATEGORIES) {
    await prisma.category.upsert({ where: { slug: c.slug }, update: c, create: c });
  }

  const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 10);
  await prisma.user.upsert({
    where: { email: ADMIN_EMAIL },
    update: { role: "ADMIN" },
    create: { email: ADMIN_EMAIL, name: "Be Local Travel", role: "ADMIN", passwordHash },
  });

  console.log(`✓ Categories ready. Admin: ${ADMIN_EMAIL}`);
  await prisma.$disconnect();
}

main().catch(async (e) => {
  console.error(e);
  await prisma.$disconnect();
  process.exit(1);
});

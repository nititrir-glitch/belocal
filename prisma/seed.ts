import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

// ---- helpers --------------------------------------------------------------

type PriceSeed = { audience: "RETAIL" | "NET"; agentTier?: string | null; amount: number };
type OptionSeed = { name: string; prices: PriceSeed[] };

async function createProduct(input: {
  slug: string;
  cityId: string;
  categoryId: string;
  type: string;
  title: string;
  summary: string;
  descriptionRich: string;
  durationMins?: number;
  image: string;
  options: OptionSeed[];
}) {
  const product = await prisma.product.create({
    data: {
      slug: input.slug,
      cityId: input.cityId,
      categoryId: input.categoryId,
      type: input.type,
      title: input.title,
      summary: input.summary,
      descriptionRich: input.descriptionRich,
      durationMins: input.durationMins,
      status: "PUBLISHED",
      currency: "VND",
      media: { create: [{ url: input.image, alt: input.title, sortOrder: 0 }] },
    },
  });

  for (const opt of input.options) {
    await prisma.productOption.create({
      data: {
        productId: product.id,
        name: opt.name,
        prices: {
          create: opt.prices.map((p) => ({
            audience: p.audience,
            agentTier: p.agentTier ?? null,
            amount: p.amount,
            currency: "VND",
          })),
        },
      },
    });
  }

  // 60 days of availability starting today. Use UTC midnight so date matching
  // against "YYYY-MM-DD" picks is timezone-safe (see createOrder).
  const now = new Date();
  const startUtc = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const slots = Array.from({ length: 60 }, (_, i) => ({
    productId: product.id,
    date: new Date(startUtc + i * 86_400_000),
    capacity: 20,
    booked: 0,
    status: "OPEN",
  }));
  await prisma.availabilitySlot.createMany({ data: slots });

  return product;
}

// Standard pricing pattern: retail, plus net rates for each agent tier.
function tieredPrices(retail: number): PriceSeed[] {
  return [
    { audience: "RETAIL", amount: retail },
    { audience: "NET", agentTier: "STANDARD", amount: Math.round(retail * 0.85) },
    { audience: "NET", agentTier: "GOLD", amount: Math.round(retail * 0.8) },
    { audience: "NET", agentTier: "PLATINUM", amount: Math.round(retail * 0.75) },
  ];
}

async function main() {
  // Idempotent reset of seed data.
  await prisma.ledgerEntry.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.order.deleteMany();
  await prisma.availabilitySlot.deleteMany();
  await prisma.price.deleteMany();
  await prisma.productOption.deleteMany();
  await prisma.productMedia.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();
  await prisma.city.deleteMany();
  await prisma.agent.deleteMany();
  await prisma.customer.deleteMany();
  await prisma.user.deleteMany();

  // ---- Cities ----
  const hanoi = await prisma.city.create({
    data: {
      slug: "hanoi",
      name: "Hanoi",
      heroImage: "https://images.unsplash.com/photo-1547981609-4b6bfe67ca0b?w=1600&q=80",
      description:
        "Vietnam's atmospheric capital — Old Quarter streets, lakeside temples, and a gateway to Halong Bay and Sapa.",
      sortOrder: 1,
    },
  });
  const hcmc = await prisma.city.create({
    data: {
      slug: "ho-chi-minh-city",
      name: "Ho Chi Minh City",
      heroImage: "https://images.unsplash.com/photo-1583417319070-4a69db38a482?w=1600&q=80",
      description:
        "The energetic southern hub (Saigon) — French-colonial landmarks, street food, and trips to the Mekong Delta and Cu Chi.",
      sortOrder: 2,
    },
  });

  // ---- Categories (the "by category" axis) ----
  const tours = await prisma.category.create({
    data: { slug: "tours", name: "Tours", kind: "TOURS", sortOrder: 1 },
  });
  const attractions = await prisma.category.create({
    data: { slug: "attractions", name: "Attractions", kind: "ATTRACTIONS", sortOrder: 2 },
  });
  const thingsToDo = await prisma.category.create({
    data: { slug: "things-to-do", name: "Things to do", kind: "THINGS_TO_DO", sortOrder: 3 },
  });
  const transport = await prisma.category.create({
    data: { slug: "transportation", name: "Transportation", kind: "TRANSPORTATION", sortOrder: 4 },
  });

  // ---- Products: Hanoi ----
  await createProduct({
    slug: "halong-bay-day-cruise",
    cityId: hanoi.id,
    categoryId: tours.id,
    type: "TOUR",
    title: "Halong Bay Full-Day Luxury Cruise",
    summary: "Cruise the emerald karst seascape with kayaking, a cave visit, and a seafood lunch.",
    descriptionRich:
      "Depart Hanoi for a full day on Halong Bay aboard a premium day cruise. Glide past towering limestone islands, kayak through hidden lagoons, explore a spectacular cave, and enjoy a fresh seafood lunch on board. Round-trip transfers included.",
    durationMins: 720,
    image: "https://images.unsplash.com/photo-1528127269322-539801943592?w=1200&q=80",
    options: [
      { name: "Adult", prices: tieredPrices(1_900_000) },
      { name: "Child (4-9)", prices: tieredPrices(1_400_000) },
    ],
  });

  await createProduct({
    slug: "hanoi-old-quarter-street-food-walk",
    cityId: hanoi.id,
    categoryId: thingsToDo.id,
    type: "THING_TO_DO",
    title: "Old Quarter Street Food Evening Walk",
    summary: "Taste your way through Hanoi's Old Quarter with a local foodie guide.",
    descriptionRich:
      "A 3-hour guided evening walk through the buzzing Old Quarter, sampling pho, bun cha, banh mi, egg coffee and more at beloved local spots. Small groups, all tastings included.",
    durationMins: 180,
    image: "https://images.unsplash.com/photo-1555126634-323283e090fa?w=1200&q=80",
    options: [{ name: "Per person", prices: tieredPrices(750_000) }],
  });

  await createProduct({
    slug: "temple-of-literature-entry",
    cityId: hanoi.id,
    categoryId: attractions.id,
    type: "ATTRACTION",
    title: "Temple of Literature — Skip-the-Line Entry",
    summary: "Visit Vietnam's first national university, a serene 11th-century landmark.",
    descriptionRich:
      "Skip-the-line entry to the Temple of Literature, dedicated to Confucius and home to Vietnam's first university. Wander tranquil courtyards, pavilions and the famous stone steles.",
    durationMins: 90,
    image: "https://images.unsplash.com/photo-1605649487212-47bdab064df7?w=1200&q=80",
    options: [{ name: "Adult", prices: tieredPrices(120_000) }],
  });

  await createProduct({
    slug: "hanoi-airport-private-transfer",
    cityId: hanoi.id,
    categoryId: transport.id,
    type: "TRANSPORT",
    title: "Noi Bai Airport ⇄ Hanoi Private Transfer",
    summary: "Private door-to-door car between Noi Bai International Airport and the city.",
    descriptionRich:
      "Comfortable private transfer between Noi Bai International Airport and any central Hanoi address. Meet-and-greet, flight tracking, and a fixed price with no surprises.",
    durationMins: 60,
    image: "https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?w=1200&q=80",
    options: [
      { name: "Sedan (1-3 pax)", prices: tieredPrices(450_000) },
      { name: "SUV (1-6 pax)", prices: tieredPrices(650_000) },
    ],
  });

  // ---- Products: Ho Chi Minh City ----
  await createProduct({
    slug: "cu-chi-tunnels-half-day",
    cityId: hcmc.id,
    categoryId: tours.id,
    type: "TOUR",
    title: "Cu Chi Tunnels Half-Day Tour",
    summary: "Explore the legendary wartime tunnel network outside Saigon.",
    descriptionRich:
      "A half-day guided tour to the Cu Chi Tunnels, the vast underground network used during the war. Crawl through preserved sections, learn the history, and see ingenious traps and field kitchens. Round-trip transfers included.",
    durationMins: 300,
    image: "https://images.unsplash.com/photo-1602002418816-5c0aeef426aa?w=1200&q=80",
    options: [{ name: "Per person", prices: tieredPrices(680_000) }],
  });

  await createProduct({
    slug: "mekong-delta-full-day",
    cityId: hcmc.id,
    categoryId: tours.id,
    type: "TOUR",
    title: "Mekong Delta Full-Day Experience",
    summary: "Sampan rides, island workshops and tropical orchards in the delta.",
    descriptionRich:
      "Cruise the Mekong Delta's waterways by boat and sampan, visit a coconut-candy workshop and bee farm, taste tropical fruit with traditional music, and enjoy a riverside lunch. Round-trip transfers included.",
    durationMins: 600,
    image: "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=1200&q=80",
    options: [
      { name: "Adult", prices: tieredPrices(890_000) },
      { name: "Child (4-9)", prices: tieredPrices(650_000) },
    ],
  });

  await createProduct({
    slug: "war-remnants-museum-entry",
    cityId: hcmc.id,
    categoryId: attractions.id,
    type: "ATTRACTION",
    title: "War Remnants Museum — Entry Ticket",
    summary: "One of Vietnam's most visited and moving museums.",
    descriptionRich:
      "Entry ticket to the War Remnants Museum in District 3, with powerful photographic exhibits and outdoor military displays documenting the war and its aftermath.",
    durationMins: 90,
    image: "https://images.unsplash.com/photo-1592194996308-7b43878e84a6?w=1200&q=80",
    options: [{ name: "Adult", prices: tieredPrices(90_000) }],
  });

  await createProduct({
    slug: "saigon-airport-private-transfer",
    cityId: hcmc.id,
    categoryId: transport.id,
    type: "TRANSPORT",
    title: "Tan Son Nhat Airport ⇄ Saigon Private Transfer",
    summary: "Private car between Tan Son Nhat Airport and central Ho Chi Minh City.",
    descriptionRich:
      "Private door-to-door transfer between Tan Son Nhat International Airport and any central District 1 address. Meet-and-greet, flight tracking and a fixed all-in price.",
    durationMins: 45,
    image: "https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=1200&q=80",
    options: [
      { name: "Sedan (1-3 pax)", prices: tieredPrices(350_000) },
      { name: "SUV (1-6 pax)", prices: tieredPrices(520_000) },
    ],
  });

  // ---- Users ----
  const adminPw = await bcrypt.hash("admin1234", 10);
  await prisma.user.create({
    data: { email: "admin@example.com", name: "Agency Admin", role: "ADMIN", passwordHash: adminPw },
  });

  const custPw = await bcrypt.hash("customer1234", 10);
  await prisma.user.create({
    data: {
      email: "customer@example.com",
      name: "Test Traveler",
      role: "CUSTOMER",
      passwordHash: custPw,
      customer: { create: { phone: "+84900000000" } },
    },
  });

  const agentPw = await bcrypt.hash("agent1234", 10);
  await prisma.user.create({
    data: {
      email: "agent@example.com",
      name: "Test Agent",
      role: "AGENT",
      passwordHash: agentPw,
      agent: {
        create: {
          companyName: "Saigon Holidays Co.",
          status: "APPROVED",
          tier: "GOLD",
          creditLimit: 50_000_000,
        },
      },
    },
  });

  console.log("✓ Seeded 2 cities, 4 categories, 8 products, and demo users.");
  console.log("  admin@example.com / admin1234   (ADMIN)");
  console.log("  customer@example.com / customer1234   (CUSTOMER)");
  console.log("  agent@example.com / agent1234   (AGENT, GOLD, approved)");
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });

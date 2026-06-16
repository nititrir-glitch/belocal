"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/server/db";
import { requireAdmin } from "@/server/auth/session";
import { PRODUCT_TYPES, PRODUCT_STATUSES } from "@/lib/enums";

const optionSchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(1, "Option name required"),
  retail: z.number().int().nonnegative(),
  netStandard: z.number().int().nonnegative().nullable(),
  netGold: z.number().int().nonnegative().nullable(),
  netPlatinum: z.number().int().nonnegative().nullable(),
});

const productSchema = z.object({
  id: z.string().optional(),
  title: z.string().trim().min(2, "Title required"),
  slug: z
    .string()
    .trim()
    .regex(/^[a-z0-9-]+$/, "Slug must be lowercase letters, numbers and dashes"),
  cityId: z.string().min(1, "Pick a city"),
  categoryId: z.string().min(1, "Pick a category"),
  type: z.enum(PRODUCT_TYPES),
  summary: z.string().trim().default(""),
  descriptionRich: z.string().trim().default(""),
  durationMins: z.number().int().positive().nullable(),
  status: z.enum(PRODUCT_STATUSES),
  capacity: z.number().int().positive().max(100000),
  images: z.array(z.string().min(1)).default([]),
  options: z.array(optionSchema).min(1, "Add at least one option"),
});

export type ProductInput = z.input<typeof productSchema>;

function priceRows(o: z.infer<typeof optionSchema>) {
  const rows: { audience: string; agentTier: string | null; amount: number; currency: string }[] = [
    { audience: "RETAIL", agentTier: null, amount: o.retail, currency: "VND" },
  ];
  if (o.netStandard != null)
    rows.push({ audience: "NET", agentTier: "STANDARD", amount: o.netStandard, currency: "VND" });
  if (o.netGold != null)
    rows.push({ audience: "NET", agentTier: "GOLD", amount: o.netGold, currency: "VND" });
  if (o.netPlatinum != null)
    rows.push({ audience: "NET", agentTier: "PLATINUM", amount: o.netPlatinum, currency: "VND" });
  return rows;
}

function genSlots(productId: string, capacity: number, days = 60) {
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

export async function saveProduct(input: ProductInput): Promise<{ error: string } | void> {
  await requireAdmin();
  const parsed = productSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid product" };
  }
  const data = parsed.data;

  // Slug uniqueness (excluding self on edit).
  const clash = await prisma.product.findFirst({
    where: { slug: data.slug, ...(data.id ? { NOT: { id: data.id } } : {}) },
    select: { id: true },
  });
  if (clash) return { error: `Slug "${data.slug}" is already in use.` };

  if (!data.id) {
    // CREATE
    const created = await prisma.product.create({
      data: {
        slug: data.slug,
        title: data.title,
        cityId: data.cityId,
        categoryId: data.categoryId,
        type: data.type,
        summary: data.summary || null,
        descriptionRich: data.descriptionRich || null,
        durationMins: data.durationMins,
        status: data.status,
        currency: "VND",
        media: { create: data.images.map((url, i) => ({ url, alt: data.title, sortOrder: i })) },
        options: {
          create: data.options.map((o, i) => ({
            name: o.name,
            sortOrder: i,
            prices: { create: priceRows(o) },
          })),
        },
      },
    });
    await prisma.availabilitySlot.createMany({ data: genSlots(created.id, data.capacity) });
  } else {
    // UPDATE
    const id = data.id;
    await prisma.product.update({
      where: { id },
      data: {
        slug: data.slug,
        title: data.title,
        cityId: data.cityId,
        categoryId: data.categoryId,
        type: data.type,
        summary: data.summary || null,
        descriptionRich: data.descriptionRich || null,
        durationMins: data.durationMins,
        status: data.status,
      },
    });

    // Media: replace wholesale (not referenced elsewhere).
    await prisma.productMedia.deleteMany({ where: { productId: id } });
    if (data.images.length) {
      await prisma.productMedia.createMany({
        data: data.images.map((url, i) => ({ productId: id, url, alt: data.title, sortOrder: i })),
      });
    }

    // Options: update existing, add new, remove deleted (only if no orders reference them).
    const existing = await prisma.productOption.findMany({
      where: { productId: id },
      select: { id: true },
    });
    const keepIds = new Set(data.options.filter((o) => o.id).map((o) => o.id!));
    for (const ex of existing) {
      if (keepIds.has(ex.id)) continue;
      const usedCount = await prisma.orderItem.count({ where: { productOptionId: ex.id } });
      if (usedCount === 0) await prisma.productOption.delete({ where: { id: ex.id } });
    }
    for (let i = 0; i < data.options.length; i++) {
      const o = data.options[i];
      if (o.id && existing.some((e) => e.id === o.id)) {
        await prisma.productOption.update({
          where: { id: o.id },
          data: { name: o.name, sortOrder: i },
        });
        await prisma.price.deleteMany({ where: { productOptionId: o.id } });
        await prisma.price.createMany({
          data: priceRows(o).map((p) => ({ ...p, productOptionId: o.id! })),
        });
      } else {
        await prisma.productOption.create({
          data: { productId: id, name: o.name, sortOrder: i, prices: { create: priceRows(o) } },
        });
      }
    }

    // Capacity: apply to future open slots that aren't already over-booked.
    await prisma.availabilitySlot.updateMany({
      where: { productId: id, booked: { lte: data.capacity } },
      data: { capacity: data.capacity },
    });
  }

  revalidatePath("/admin/products");
  redirect("/admin/products");
}

export async function deleteProductFormAction(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  if (id) await deleteProduct(id);
}

export async function deleteProduct(id: string): Promise<{ archived: boolean }> {
  await requireAdmin();
  const used = await prisma.orderItem.count({ where: { productId: id } });
  if (used > 0) {
    // Can't hard-delete a product with bookings — archive it instead.
    await prisma.product.update({ where: { id }, data: { status: "ARCHIVED" } });
    revalidatePath("/admin/products");
    return { archived: true };
  }
  await prisma.product.delete({ where: { id } });
  revalidatePath("/admin/products");
  return { archived: false };
}

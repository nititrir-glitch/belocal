"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/server/db";
import { requireAdmin } from "@/server/auth/session";
import { slugify } from "@/lib/slug";
import { CATEGORY_KINDS } from "@/lib/enums";

function validKind(v: string): string {
  return (CATEGORY_KINDS as readonly string[]).includes(v) ? v : "THINGS_TO_DO";
}

export async function createCategoryAction(formData: FormData) {
  await requireAdmin();
  const name = String(formData.get("name") ?? "").trim();
  if (!name) redirect("/admin/categories?error=Name+required");
  const slug = slugify(String(formData.get("slug") ?? "") || name);
  const exists = await prisma.category.findUnique({ where: { slug } });
  if (exists) redirect("/admin/categories?error=Slug+already+used");
  await prisma.category.create({
    data: {
      name,
      slug,
      kind: validKind(String(formData.get("kind") ?? "")),
      sortOrder: Number(formData.get("sortOrder") ?? 0) || 0,
    },
  });
  revalidatePath("/admin/categories");
  redirect("/admin/categories");
}

export async function updateCategoryAction(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (!id) return;
  await prisma.category.update({
    where: { id },
    data: {
      name: String(formData.get("name") ?? "").trim(),
      kind: validKind(String(formData.get("kind") ?? "")),
      sortOrder: Number(formData.get("sortOrder") ?? 0) || 0,
    },
  });
  revalidatePath("/admin/categories");
  redirect("/admin/categories");
}

export async function deleteCategoryAction(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (!id) return;
  const count = await prisma.product.count({ where: { categoryId: id } });
  if (count > 0) redirect("/admin/categories?error=Remove+its+products+first");
  await prisma.category.delete({ where: { id } });
  revalidatePath("/admin/categories");
  redirect("/admin/categories");
}

"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/server/db";
import { requireAdmin } from "@/server/auth/session";
import { slugify } from "@/lib/slug";

export async function createCityAction(formData: FormData) {
  await requireAdmin();
  const name = String(formData.get("name") ?? "").trim();
  if (!name) redirect("/admin/cities?error=Name+required");
  const slug = slugify(String(formData.get("slug") ?? "") || name);
  const exists = await prisma.city.findUnique({ where: { slug } });
  if (exists) redirect("/admin/cities?error=Slug+already+used");
  await prisma.city.create({
    data: {
      name,
      slug,
      description: String(formData.get("description") ?? "").trim() || null,
      heroImage: String(formData.get("heroImage") ?? "").trim() || null,
      sortOrder: Number(formData.get("sortOrder") ?? 0) || 0,
      isPublished: true,
    },
  });
  revalidatePath("/admin/cities");
  redirect("/admin/cities");
}

export async function updateCityAction(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (!id) return;
  await prisma.city.update({
    where: { id },
    data: {
      name: String(formData.get("name") ?? "").trim(),
      description: String(formData.get("description") ?? "").trim() || null,
      heroImage: String(formData.get("heroImage") ?? "").trim() || null,
      sortOrder: Number(formData.get("sortOrder") ?? 0) || 0,
      isPublished: formData.get("isPublished") === "on",
    },
  });
  revalidatePath("/admin/cities");
  redirect("/admin/cities");
}

export async function deleteCityAction(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (!id) return;
  const count = await prisma.product.count({ where: { cityId: id } });
  if (count > 0) redirect("/admin/cities?error=Remove+its+products+first");
  await prisma.city.delete({ where: { id } });
  revalidatePath("/admin/cities");
  redirect("/admin/cities");
}

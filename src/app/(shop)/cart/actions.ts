"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { addLine, updateLineQty, removeLine } from "@/server/cart/cart";

const addSchema = z.object({
  productId: z.string().min(1),
  optionId: z.string().min(1),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  qty: z.coerce.number().int().min(1).max(20),
});

export async function addToCartAction(formData: FormData) {
  const parsed = addSchema.safeParse({
    productId: formData.get("productId"),
    optionId: formData.get("optionId"),
    date: formData.get("date"),
    qty: formData.get("qty"),
  });
  if (!parsed.success) {
    redirect("/cart?error=invalid");
  }
  await addLine(parsed.data);
  redirect("/cart");
}

export async function updateQtyAction(formData: FormData) {
  const key = String(formData.get("key") ?? "");
  const qty = Number(formData.get("qty") ?? 0);
  if (key) await updateLineQty(key, qty);
  revalidatePath("/cart");
}

export async function removeLineAction(formData: FormData) {
  const key = String(formData.get("key") ?? "");
  if (key) await removeLine(key);
  revalidatePath("/cart");
}

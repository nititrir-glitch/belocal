"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createOrderFromCart } from "@/server/booking/createOrder";

const schema = z.object({
  name: z.string().trim().min(2, "Please enter your name"),
  email: z.string().trim().email("Enter a valid email"),
  phone: z.string().trim().optional(),
});

export async function checkoutAction(formData: FormData) {
  const parsed = schema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    phone: formData.get("phone") || undefined,
  });
  if (!parsed.success) {
    const msg = parsed.error.issues[0]?.message ?? "Invalid details";
    redirect(`/checkout?error=${encodeURIComponent(msg)}`);
  }

  let paymentUrl: string;
  try {
    const order = await createOrderFromCart(parsed.data);
    paymentUrl = order.paymentUrl;
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Could not start payment";
    redirect(`/checkout?error=${encodeURIComponent(msg)}`);
  }

  // Redirect to the 2C2P hosted page (or the dev mock).
  redirect(paymentUrl);
}

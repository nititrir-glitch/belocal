// Settle a payment. The SINGLE place an order becomes CONFIRMED or FAILED —
// called by both the real 2C2P webhook and the dev mock page, so behaviour is
// identical. Idempotent: 2C2P retries webhooks, so terminal states are no-ops.
import "server-only";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/server/db";
import { assertTransition } from "./orderStatus";
import type { OrderStatus } from "@/lib/enums";

export type SettleResult = "confirmed" | "failed" | "already_settled" | "not_found";

export async function settlePayment(params: {
  providerRef: string;
  success: boolean;
  rawPayload?: Prisma.InputJsonValue;
}): Promise<SettleResult> {
  const { providerRef, success, rawPayload } = params;

  const payment = await prisma.payment.findUnique({
    where: { provider_providerRef: { provider: "2C2P", providerRef } },
    include: { order: { include: { items: true } } },
  });
  if (!payment || !payment.order) return "not_found";

  // Idempotency guard — already-terminal payments are no-ops.
  if (payment.status === "SUCCESS") return "already_settled";
  if (payment.status === "FAILED") return "already_settled";

  const order = payment.order;

  if (success) {
    await prisma.$transaction(async (tx) => {
      await tx.payment.update({
        where: { id: payment.id },
        data: { status: "SUCCESS", processedAt: new Date(), ...(rawPayload ? { rawPayload } : {}) },
      });
      assertTransition(order.status as OrderStatus, "CONFIRMED");
      await tx.order.update({ where: { id: order.id }, data: { status: "CONFIRMED" } });
    });
    return "confirmed";
  }

  // Payment failed — release the availability holds taken at order creation.
  await prisma.$transaction(async (tx) => {
    await tx.payment.update({
      where: { id: payment.id },
      data: { status: "FAILED", processedAt: new Date(), ...(rawPayload ? { rawPayload } : {}) },
    });
    assertTransition(order.status as OrderStatus, "FAILED");
    await tx.order.update({ where: { id: order.id }, data: { status: "FAILED" } });
    for (const item of order.items) {
      if (!item.slotDate) continue;
      await tx.availabilitySlot.updateMany({
        where: { productId: item.productId, date: item.slotDate },
        data: { booked: { decrement: item.qty } },
      });
    }
  });
  return "failed";
}

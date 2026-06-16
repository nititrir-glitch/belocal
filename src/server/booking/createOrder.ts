// Create an order from the current cart, hold availability, and start a hosted
// 2C2P payment. Runs from a server action so cookie mutation (clearing the cart)
// is allowed. Prices are re-resolved inside getDetailedCart — never trusted from
// the client.
import "server-only";
import { prisma } from "@/server/db";
import { getDetailedCart, clearCart } from "@/server/cart/cart";
import { createHostedPayment } from "@/server/payments/2c2p/client";

export interface Contact {
  name: string;
  email: string;
  phone?: string;
}

export interface CreatedOrder {
  orderNo: string;
  paymentUrl: string;
  mode: "2c2p" | "mock";
}

function genOrderNo(): string {
  const t = Date.now().toString(36).toUpperCase();
  const r = Math.floor(Math.random() * 1_000_000)
    .toString(36)
    .toUpperCase()
    .padStart(4, "0");
  return `VT-${t}-${r}`;
}

export async function createOrderFromCart(contact: Contact): Promise<CreatedOrder> {
  const cart = await getDetailedCart();
  if (cart.lines.length === 0) throw new Error("Your cart is empty.");

  const orderNo = genOrderNo();

  await prisma.$transaction(async (tx) => {
    // Hold availability with capacity guards.
    for (const l of cart.lines) {
      const date = new Date(`${l.date}T00:00:00.000Z`);
      const slot = await tx.availabilitySlot.findUnique({
        where: { productId_date: { productId: l.productId, date } },
      });
      if (!slot || slot.status !== "OPEN") {
        throw new Error(`No availability for ${l.productTitle} on ${l.date}.`);
      }
      if (slot.booked + l.qty > slot.capacity) {
        throw new Error(
          `Only ${slot.capacity - slot.booked} space(s) left for ${l.productTitle} on ${l.date}.`,
        );
      }
      await tx.availabilitySlot.update({
        where: { id: slot.id },
        data: { booked: { increment: l.qty } },
      });
    }

    const order = await tx.order.create({
      data: {
        orderNo,
        channel: "B2C",
        contactName: contact.name,
        contactEmail: contact.email,
        contactPhone: contact.phone || null,
        status: "AWAITING_PAYMENT",
        paymentMethod: "ONLINE_2C2P",
        subtotal: cart.subtotal,
        total: cart.total,
        currency: "VND",
        items: {
          create: cart.lines.map((l) => ({
            productId: l.productId,
            productOptionId: l.optionId,
            slotDate: new Date(`${l.date}T00:00:00.000Z`),
            qty: l.qty,
            unitPriceApplied: l.unitPrice,
            audienceApplied: l.audience,
            agentTierApplied: l.agentTier,
            lineTotal: l.lineTotal,
            productTitle: l.productTitle,
          })),
        },
      },
    });

    await tx.payment.create({
      data: {
        orderId: order.id,
        provider: "2C2P",
        providerRef: orderNo,
        amount: cart.total,
        currency: "VND",
        status: "INITIATED",
      },
    });
  });

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const payment = await createHostedPayment({
    invoiceNo: orderNo,
    amount: cart.total,
    description: `Be Local Travel order ${orderNo}`,
    frontendReturnUrl: `${appUrl}/checkout/result?order=${orderNo}`,
    backendReturnUrl: `${appUrl}/api/webhooks/2c2p`,
  });

  await clearCart();
  return { orderNo, paymentUrl: payment.paymentUrl, mode: payment.mode };
}

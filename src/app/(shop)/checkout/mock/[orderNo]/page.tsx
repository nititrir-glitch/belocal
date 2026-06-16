import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/server/db";
import { formatVnd } from "@/lib/money";
import { simulatePaymentAction } from "./actions";

export const metadata: Metadata = { title: "Test payment", robots: { index: false } };

export default async function MockPaymentPage({
  params,
}: {
  params: Promise<{ orderNo: string }>;
}) {
  const { orderNo } = await params;
  const order = await prisma.order.findUnique({
    where: { orderNo },
    include: { items: true },
  });
  if (!order) notFound();

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <div className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-center text-sm font-medium text-amber-800">
        🧪 TEST PAYMENT — 2C2P sandbox not configured. This simulates the hosted page.
      </div>

      <div className="mt-6 rounded-2xl border border-gray-200 p-6">
        <h1 className="text-lg font-bold text-gray-900">Confirm payment</h1>
        <p className="mt-1 text-sm text-gray-500">Order {order.orderNo}</p>

        <ul className="mt-4 space-y-2 border-y border-gray-100 py-4 text-sm">
          {order.items.map((it) => (
            <li key={it.id} className="flex justify-between">
              <span className="text-gray-700">
                {it.productTitle} × {it.qty}
              </span>
              <span className="font-medium text-gray-900">{formatVnd(it.lineTotal)}</span>
            </li>
          ))}
        </ul>

        <div className="mt-4 flex justify-between text-lg font-bold text-gray-900">
          <span>Total</span>
          <span>{formatVnd(order.total)}</span>
        </div>

        <div className="mt-6 space-y-3">
          <form action={simulatePaymentAction}>
            <input type="hidden" name="orderNo" value={order.orderNo} />
            <input type="hidden" name="outcome" value="success" />
            <button className="w-full rounded-lg bg-brand px-4 py-3 font-semibold text-white hover:bg-brand-dark">
              Pay {formatVnd(order.total)}
            </button>
          </form>
          <form action={simulatePaymentAction}>
            <input type="hidden" name="orderNo" value={order.orderNo} />
            <input type="hidden" name="outcome" value="fail" />
            <button className="w-full rounded-lg border border-gray-300 px-4 py-3 font-medium text-gray-600 hover:bg-gray-50">
              Simulate failed payment
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

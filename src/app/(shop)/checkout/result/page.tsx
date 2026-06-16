import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/server/db";
import { formatVnd } from "@/lib/money";

export const metadata: Metadata = { title: "Booking result", robots: { index: false } };

export default async function CheckoutResultPage({
  searchParams,
}: {
  searchParams: Promise<{ order?: string }>;
}) {
  const { order: orderNo } = await searchParams;
  const order = orderNo
    ? await prisma.order.findUnique({ where: { orderNo }, include: { items: true } })
    : null;

  if (!order) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-gray-900">Booking not found</h1>
        <Link href="/" className="mt-6 inline-block text-brand-dark hover:underline">
          Back to home
        </Link>
      </div>
    );
  }

  const confirmed = order.status === "CONFIRMED";
  const failed = order.status === "FAILED";

  return (
    <div className="mx-auto max-w-lg px-4 py-12">
      <div className="rounded-2xl border border-gray-200 p-8 text-center">
        {confirmed ? (
          <>
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-accent-soft text-3xl">
              ✓
            </div>
            <h1 className="mt-4 text-2xl font-bold text-gray-900">Booking confirmed!</h1>
            <p className="mt-1 text-gray-500">
              A confirmation has been sent to {order.contactEmail}.
            </p>
          </>
        ) : failed ? (
          <>
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-100 text-3xl">
              ✕
            </div>
            <h1 className="mt-4 text-2xl font-bold text-gray-900">Payment failed</h1>
            <p className="mt-1 text-gray-500">
              Your payment didn&apos;t go through and the booking was released. Please try again.
            </p>
          </>
        ) : (
          <>
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-amber-100 text-3xl">
              ⏳
            </div>
            <h1 className="mt-4 text-2xl font-bold text-gray-900">Payment pending</h1>
            <p className="mt-1 text-gray-500">
              We haven&apos;t received confirmation yet. This page updates once payment completes.
            </p>
          </>
        )}

        <div className="mt-6 rounded-xl bg-gray-50 p-4 text-left text-sm">
          <div className="flex justify-between text-gray-500">
            <span>Order</span>
            <span className="font-medium text-gray-900">{order.orderNo}</span>
          </div>
          <ul className="mt-3 space-y-1 border-t border-gray-200 pt-3">
            {order.items.map((it) => (
              <li key={it.id} className="flex justify-between">
                <span className="text-gray-600">
                  {it.productTitle} × {it.qty}
                </span>
                <span className="text-gray-900">{formatVnd(it.lineTotal)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-3 flex justify-between border-t border-gray-200 pt-3 font-bold text-gray-900">
            <span>Total</span>
            <span>{formatVnd(order.total)}</span>
          </div>
        </div>

        <div className="mt-6 flex justify-center gap-3">
          {failed && (
            <Link
              href="/"
              className="rounded-lg bg-brand px-5 py-2.5 font-semibold text-white hover:bg-brand-dark"
            >
              Browse again
            </Link>
          )}
          <Link
            href="/"
            className="rounded-lg border border-gray-300 px-5 py-2.5 font-medium text-gray-700 hover:bg-gray-50"
          >
            Back to home
          </Link>
        </div>
      </div>
    </div>
  );
}

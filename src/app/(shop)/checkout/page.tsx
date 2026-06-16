import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getDetailedCart } from "@/server/cart/cart";
import { formatVnd } from "@/lib/money";
import { COMMERCE_ENABLED } from "@/lib/config";
import { checkoutAction } from "./actions";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };

export default async function CheckoutPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  if (!COMMERCE_ENABLED) redirect("/");
  const [cart, sp] = await Promise.all([getDetailedCart(), searchParams]);
  if (cart.lines.length === 0) redirect("/cart");

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900">Checkout</h1>

      {sp.error && (
        <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {sp.error}
        </div>
      )}

      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_320px]">
        {/* Contact form */}
        <form action={checkoutAction} className="space-y-4 rounded-xl border border-gray-200 p-5">
          <h2 className="font-semibold text-gray-900">Your details</h2>
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-700">
              Full name
            </label>
            <input
              id="name"
              name="name"
              required
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
            />
            <p className="mt-1 text-xs text-gray-400">Your booking confirmation goes here.</p>
          </div>
          <div>
            <label htmlFor="phone" className="block text-sm font-medium text-gray-700">
              Phone <span className="text-gray-400">(optional)</span>
            </label>
            <input
              id="phone"
              name="phone"
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
            />
          </div>
          <button className="w-full rounded-lg bg-brand px-4 py-3 font-semibold text-white hover:bg-brand-dark">
            Pay {formatVnd(cart.total)} with 2C2P
          </button>
          <p className="text-center text-xs text-gray-400">
            You&apos;ll be redirected to a secure 2C2P payment page.
          </p>
        </form>

        {/* Summary */}
        <aside className="h-fit rounded-xl border border-gray-200 p-5">
          <h2 className="font-semibold text-gray-900">Order summary</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {cart.lines.map((l) => (
              <li key={l.key} className="flex justify-between gap-2">
                <span className="text-gray-600">
                  {l.productTitle}
                  <span className="text-gray-400">
                    {" "}
                    · {l.optionName} · {l.date} × {l.qty}
                  </span>
                </span>
                <span className="shrink-0 font-medium text-gray-900">{formatVnd(l.lineTotal)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex justify-between border-t border-gray-100 pt-3 text-lg font-bold text-gray-900">
            <span>Total</span>
            <span>{formatVnd(cart.total)}</span>
          </div>
          <Link href="/cart" className="mt-3 block text-center text-sm text-gray-500 hover:text-brand-dark">
            Edit cart
          </Link>
        </aside>
      </div>
    </div>
  );
}

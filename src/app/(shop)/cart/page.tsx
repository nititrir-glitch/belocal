import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getDetailedCart } from "@/server/cart/cart";
import { formatVnd } from "@/lib/money";
import { COMMERCE_ENABLED } from "@/lib/config";
import { updateQtyAction, removeLineAction } from "./actions";

export const metadata: Metadata = { title: "Your cart", robots: { index: false } };

export default async function CartPage() {
  if (!COMMERCE_ENABLED) redirect("/");
  const cart = await getDetailedCart();

  if (cart.lines.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-gray-900">Your cart is empty</h1>
        <p className="mt-2 text-gray-500">Find something to do in Vietnam.</p>
        <Link
          href="/"
          className="mt-6 inline-block rounded-lg bg-brand px-5 py-2.5 font-semibold text-white hover:bg-brand-dark"
        >
          Browse experiences
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900">Your cart</h1>

      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_320px]">
        <ul className="space-y-4">
          {cart.lines.map((l) => (
            <li key={l.key} className="flex gap-4 rounded-xl border border-gray-200 p-3">
              <div className="relative h-20 w-28 shrink-0 overflow-hidden rounded-lg bg-gray-100">
                {l.image && <Image src={l.image} alt={l.productTitle} fill className="object-cover" sizes="112px" />}
              </div>
              <div className="flex flex-1 flex-col">
                <Link href={`/products/${l.productSlug}`} className="font-semibold text-gray-900 hover:text-brand-dark">
                  {l.productTitle}
                </Link>
                <div className="text-sm text-gray-500">
                  {l.cityName} · {l.optionName} · {l.date}
                </div>
                <div className="mt-auto flex items-center justify-between pt-2">
                  <form action={updateQtyAction} className="flex items-center gap-2">
                    <input type="hidden" name="key" value={l.key} />
                    <label className="text-sm text-gray-500" htmlFor={`qty-${l.key}`}>
                      Qty
                    </label>
                    <input
                      id={`qty-${l.key}`}
                      type="number"
                      name="qty"
                      defaultValue={l.qty}
                      min={0}
                      max={20}
                      className="w-16 rounded-md border border-gray-300 px-2 py-1 text-sm"
                    />
                    <button className="rounded-md border border-gray-300 px-2 py-1 text-xs font-medium text-gray-600 hover:bg-gray-50">
                      Update
                    </button>
                  </form>
                  <div className="text-right">
                    <div className="text-xs text-gray-400">
                      {formatVnd(l.unitPrice)} × {l.qty}
                    </div>
                    <div className="font-bold text-gray-900">{formatVnd(l.lineTotal)}</div>
                  </div>
                </div>
              </div>
              <form action={removeLineAction}>
                <input type="hidden" name="key" value={l.key} />
                <button className="text-gray-300 hover:text-red-500" aria-label="Remove">
                  ✕
                </button>
              </form>
            </li>
          ))}
        </ul>

        <aside className="h-fit rounded-xl border border-gray-200 p-5">
          <div className="flex justify-between text-sm text-gray-600">
            <span>Subtotal ({cart.itemCount} items)</span>
            <span>{formatVnd(cart.subtotal)}</span>
          </div>
          <div className="mt-3 flex justify-between border-t border-gray-100 pt-3 text-lg font-bold text-gray-900">
            <span>Total</span>
            <span>{formatVnd(cart.total)}</span>
          </div>
          <Link
            href="/checkout"
            className="mt-5 block w-full rounded-lg bg-brand px-4 py-3 text-center font-semibold text-white hover:bg-brand-dark"
          >
            Proceed to checkout
          </Link>
          <Link href="/" className="mt-3 block text-center text-sm text-gray-500 hover:text-brand-dark">
            Continue browsing
          </Link>
        </aside>
      </div>
    </div>
  );
}

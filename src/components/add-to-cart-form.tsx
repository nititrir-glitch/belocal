import { addToCartAction } from "@/app/(shop)/cart/actions";
import { formatVnd } from "@/lib/money";

export interface OptionPrice {
  id: string;
  name: string;
  amount: number | null;
}

function isoDate(d: Date): string {
  return d.toISOString().slice(0, 10);
}

export function AddToCartForm({
  productId,
  options,
  fromPrice,
}: {
  productId: string;
  options: OptionPrice[];
  fromPrice?: number;
}) {
  const today = new Date();
  const max = new Date(today);
  max.setDate(today.getDate() + 59);
  const bookable = options.some((o) => o.amount != null);

  return (
    <form action={addToCartAction} className="space-y-4">
      <input type="hidden" name="productId" value={productId} />

      <div>
        <label htmlFor="optionId" className="block text-sm font-medium text-gray-700">
          Option
        </label>
        <select
          id="optionId"
          name="optionId"
          className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
          required
        >
          {options.map((o) => (
            <option key={o.id} value={o.id} disabled={o.amount == null}>
              {o.name}
              {o.amount != null ? ` — ${formatVnd(o.amount)}` : " — Unavailable"}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="date" className="block text-sm font-medium text-gray-700">
            Date
          </label>
          <input
            id="date"
            type="date"
            name="date"
            defaultValue={isoDate(today)}
            min={isoDate(today)}
            max={isoDate(max)}
            className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
            required
          />
        </div>
        <div>
          <label htmlFor="qty" className="block text-sm font-medium text-gray-700">
            Travelers
          </label>
          <input
            id="qty"
            type="number"
            name="qty"
            defaultValue={1}
            min={1}
            max={20}
            className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
            required
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={!bookable}
        className="w-full rounded-lg bg-brand px-4 py-3 text-center font-semibold text-white hover:bg-brand-dark disabled:cursor-not-allowed disabled:bg-gray-300"
      >
        {bookable
          ? fromPrice != null
            ? `Add to cart — from ${formatVnd(fromPrice)}`
            : "Add to cart"
          : "Currently unavailable"}
      </button>
      <p className="text-center text-xs text-gray-400">Secure checkout · Pay in VND via 2C2P</p>
    </form>
  );
}

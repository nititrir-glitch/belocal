import Link from "next/link";
import { formatVnd } from "@/lib/money";
import { CONTACT } from "@/lib/config";

// Shown on product pages while online booking is off: prices + an enquiry CTA.
export function BookingCta({ options }: { options: { name: string; amount: number | null }[] }) {
  return (
    <div>
      <div className="text-sm font-semibold text-gray-900">Prices</div>
      <ul className="mt-3 space-y-2">
        {options.map((o, i) => (
          <li
            key={i}
            className="flex items-center justify-between rounded-lg border border-gray-100 px-3 py-2"
          >
            <span className="text-sm text-gray-800">{o.name}</span>
            <span className="font-semibold text-gray-900">
              {o.amount != null ? formatVnd(o.amount) : "—"}
            </span>
          </li>
        ))}
      </ul>

      <Link
        href="/contact"
        className="mt-4 block w-full rounded-lg bg-brand px-4 py-3 text-center font-semibold text-white hover:bg-brand-dark"
      >
        Book this experience
      </Link>
      <a
        href={`tel:${CONTACT.phoneTel}`}
        className="mt-2 block text-center text-sm font-medium text-accent-strong hover:underline"
      >
        or call {CONTACT.phoneDisplay}
      </a>
      <p className="mt-2 text-center text-xs text-gray-400">
        We&apos;ll confirm availability and arrange payment with you.
      </p>
    </div>
  );
}

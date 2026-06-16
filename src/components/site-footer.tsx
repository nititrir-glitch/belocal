import Link from "next/link";
import { LogoFull } from "@/components/logo";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-gray-200 bg-gray-50">
      <div className="mx-auto max-w-6xl px-4 py-10 text-sm text-gray-500">
        <div className="flex flex-col justify-between gap-4 md:flex-row">
          <div>
            <LogoFull className="h-16 w-auto" />
            <p className="mt-2 max-w-sm">
              Tours, attractions, transport and experiences across Vietnam. For travelers and trade
              partners.
            </p>
          </div>
          <div className="flex gap-10">
            <div>
              <div className="font-semibold text-gray-700">Explore</div>
              <ul className="mt-2 space-y-1">
                <li>
                  <Link href="/hanoi" className="hover:text-brand-dark">
                    Hanoi
                  </Link>
                </li>
                <li>
                  <Link href="/ho-chi-minh-city" className="hover:text-brand-dark">
                    Ho Chi Minh City
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <div className="font-semibold text-gray-700">Trade</div>
              <ul className="mt-2 space-y-1">
                <li>
                  <Link href="/agent" className="hover:text-brand-dark">
                    Agent portal
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="hover:text-brand-dark">
                    Contact us
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Contact */}
        <div className="mt-8 grid gap-2 border-t border-gray-200 pt-6 text-sm sm:grid-cols-3">
          <div>
            <div className="font-semibold text-gray-700">Văn phòng / Office</div>
            <p className="mt-1">Số 22 ngõ 15 Bùi Ngọc Dương, Bạch Mai, Hà Nội, Việt Nam</p>
          </div>
          <div>
            <div className="font-semibold text-gray-700">Hotline</div>
            <a href="tel:+84936355009" className="mt-1 inline-block hover:text-brand-dark">
              0936 355 009
            </a>
          </div>
          <div>
            <div className="font-semibold text-gray-700">Email</div>
            <a
              href="mailto:travel.belocal@gmail.com"
              className="mt-1 inline-block hover:text-brand-dark"
            >
              travel.belocal@gmail.com
            </a>
          </div>
        </div>
        <p className="mt-8 text-xs text-gray-400">
          © {new Date().getFullYear()} Be Local Travel. Prices in VND.
        </p>
      </div>
    </footer>
  );
}

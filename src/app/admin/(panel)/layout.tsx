import Link from "next/link";
import { LogoMark } from "@/components/logo";
import { requireAdmin } from "@/server/auth/session";
import { logoutAction } from "../login/actions";

const NAV = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/products", label: "Products" },
  { href: "/admin/cities", label: "Cities" },
  { href: "/admin/categories", label: "Categories" },
];

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const session = await requireAdmin();

  return (
    <div className="flex min-h-screen">
      <aside className="flex w-56 shrink-0 flex-col border-r border-gray-200 bg-white">
        <Link href="/admin" className="flex items-center gap-2 border-b border-gray-200 px-4 py-4">
          <LogoMark className="h-8 w-8" />
          <span className="font-serif text-lg font-medium text-brand-dark">belocal admin</span>
        </Link>
        <nav className="flex-1 space-y-1 p-3">
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className="block rounded-md px-3 py-2 text-sm font-medium text-gray-700 hover:bg-accent-soft hover:text-brand-dark"
            >
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="border-t border-gray-200 p-3">
          <div className="px-2 pb-2 text-xs text-gray-500">
            <div className="font-medium text-gray-700">{session.name ?? session.email}</div>
            <div>{session.role}</div>
          </div>
          <div className="flex gap-2">
            <Link
              href="/"
              target="_blank"
              className="flex-1 rounded-md border border-gray-300 px-2 py-1.5 text-center text-xs font-medium text-gray-600 hover:bg-gray-50"
            >
              View site
            </Link>
            <form action={logoutAction} className="flex-1">
              <button className="w-full rounded-md border border-gray-300 px-2 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-50">
                Sign out
              </button>
            </form>
          </div>
        </div>
      </aside>

      <main className="flex-1 overflow-x-hidden p-8">{children}</main>
    </div>
  );
}

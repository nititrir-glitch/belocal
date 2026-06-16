import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin — Be Local Travel",
  robots: { index: false, follow: false },
};

// Outer admin layout (no auth guard — the login page lives here too).
export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen bg-gray-50 text-gray-900">{children}</div>;
}

// Lightweight session using a jose-signed JWT cookie. Used for the admin panel
// now; the same mechanism extends to B2C customers and B2B agents in Phase 2.
// (When full Auth.js/OAuth is needed later this can be swapped in behind the
// same getSession()/requireAdmin() helpers.)
import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SignJWT, jwtVerify } from "jose";
import type { UserRole } from "@/lib/enums";

const COOKIE = "session";
const secret = new TextEncoder().encode(
  process.env.AUTH_SECRET ?? "dev-secret-change-me-in-production-0123456789abcdef",
);

export interface Session {
  userId: string;
  email: string;
  name: string | null;
  role: UserRole;
}

export async function createSession(s: Session): Promise<void> {
  const token = await new SignJWT({ email: s.email, name: s.name, role: s.role })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(s.userId)
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(secret);

  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
    secure: process.env.NODE_ENV === "production",
  });
}

export async function getSession(): Promise<Session | null> {
  const raw = (await cookies()).get(COOKIE)?.value;
  if (!raw) return null;
  try {
    const { payload } = await jwtVerify(raw, secret);
    return {
      userId: String(payload.sub),
      email: String(payload.email ?? ""),
      name: (payload.name as string | null) ?? null,
      role: payload.role as UserRole,
    };
  } catch {
    return null;
  }
}

export async function destroySession(): Promise<void> {
  (await cookies()).delete(COOKIE);
}

/** Guard for admin pages — redirects to login unless ADMIN or STAFF. */
export async function requireAdmin(): Promise<Session> {
  const session = await getSession();
  if (!session || (session.role !== "ADMIN" && session.role !== "STAFF")) {
    redirect("/admin/login");
  }
  return session;
}

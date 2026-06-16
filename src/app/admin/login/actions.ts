"use server";

import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/server/db";
import { createSession, destroySession } from "@/server/auth/session";
import type { UserRole } from "@/lib/enums";

const schema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
});

export async function loginAction(formData: FormData) {
  const parsed = schema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) redirect("/admin/login?error=1");

  const user = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  const ok =
    user?.passwordHash && (await bcrypt.compare(parsed.data.password, user.passwordHash));
  if (!user || !ok || (user.role !== "ADMIN" && user.role !== "STAFF")) {
    redirect("/admin/login?error=1");
  }

  await createSession({
    userId: user.id,
    email: user.email,
    name: user.name,
    role: user.role as UserRole,
  });
  redirect("/admin");
}

export async function logoutAction() {
  await destroySession();
  redirect("/admin/login");
}

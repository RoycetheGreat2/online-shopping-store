import type { User as SupabaseAuthUser } from "@supabase/supabase-js";
import { UserRole } from "@prisma/client";

import { prisma } from "@/lib/db";

/**
 * Maps Supabase JWT `app_metadata.role` to Prisma. When metadata omits `role`, keep the
 * existing database role so a Prisma `ADMIN` row is not overwritten on every sign-in.
 */
function resolveRole(user: SupabaseAuthUser, previous: UserRole | undefined): UserRole {
  const r = user.app_metadata?.role;
  if (r === "admin" || r === "ADMIN") return UserRole.ADMIN;
  if (r === "customer" || r === "CUSTOMER") return UserRole.CUSTOMER;
  return previous ?? UserRole.CUSTOMER;
}

/**
 * Keeps Prisma `User` aligned with Supabase Auth. `User.id` is the Supabase auth user UUID.
 */
export async function upsertUserFromSupabaseAuth(user: SupabaseAuthUser): Promise<{ ok: true } | { ok: false; error: string }> {
  const email = user.email;
  if (!email) {
    return { ok: false, error: "missing_email" };
  }

  const name =
    (typeof user.user_metadata?.full_name === "string" && user.user_metadata.full_name) ||
    (typeof user.user_metadata?.name === "string" && user.user_metadata.name) ||
    null;
  const image =
    (typeof user.user_metadata?.avatar_url === "string" && user.user_metadata.avatar_url) || null;
  const emailVerified = user.email_confirmed_at ? new Date(user.email_confirmed_at) : null;

  const existing = await prisma.user.findUnique({
    where: { id: user.id },
    select: { role: true },
  });
  const role = resolveRole(user, existing?.role);

  await prisma.user.upsert({
    where: { id: user.id },
    create: {
      id: user.id,
      email,
      name,
      image,
      emailVerified,
      role,
    },
    update: {
      email,
      name,
      image,
      emailVerified,
      role,
    },
  });

  return { ok: true };
}

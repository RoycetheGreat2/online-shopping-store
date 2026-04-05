import { prisma } from "@/lib/db";
import { createClient } from "@/utils/supabase/server";

export async function getSupabaseUserId(): Promise<string | null> {
  try {
    const supabase = await createClient();
    const { data } = await supabase.auth.getUser();
    return data.user?.id ?? null;
  } catch {
    return null;
  }
}

export async function isAdminUser(): Promise<boolean> {
  const id = await getSupabaseUserId();
  if (!id) return false;
  try {
    const row = await prisma.user.findUnique({
      where: { id },
      select: { role: true },
    });
    return row?.role === "ADMIN";
  } catch {
    return false;
  }
}

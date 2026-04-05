import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

import { cartService } from "@/server/services/cart.service";
import { upsertUserFromSupabaseAuth } from "@/server/services/user-sync.service";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY;

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/collection";

  if (!supabaseUrl || !supabaseKey || !code) {
    return NextResponse.redirect(`${origin}/login?error=auth`);
  }

  const cookieStore = await cookies();
  const supabase = createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet: { name: string; value: string; options?: Record<string, unknown> }[]) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options as Parameters<typeof cookieStore.set>[2]),
          );
        } catch {
          /* set from route handler; ignore if unavailable */
        }
      },
    },
  });

  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) {
    return NextResponse.redirect(`${origin}/login?error=session`);
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (user) {
    await upsertUserFromSupabaseAuth(user);
    await cartService.mergeGuestCartAfterAuth();
  }

  const safeNext = next.startsWith("/") ? next : "/collection";
  return NextResponse.redirect(`${origin}${safeNext}`);
}

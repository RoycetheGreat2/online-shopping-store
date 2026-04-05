import { type NextRequest } from "next/server";

import { LV_CART_COOKIE_MAX_AGE, LV_CART_SESSION_COOKIE } from "@/lib/cart-cookie";
import { updateSession } from "@/utils/supabase/middleware";

export async function middleware(request: NextRequest) {
  const response = await updateSession(request);
  if (!request.cookies.get(LV_CART_SESSION_COOKIE)?.value) {
    response.cookies.set(LV_CART_SESSION_COOKIE, globalThis.crypto.randomUUID(), {
      httpOnly: true,
      path: "/",
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: LV_CART_COOKIE_MAX_AGE,
    });
  }
  return response;
}

export const config = {
  matcher: [
    /*
     * Match all request paths except static assets and image optimization.
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};

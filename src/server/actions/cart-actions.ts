"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { safeInternalPath } from "@/lib/safe-redirect";
import { cartService } from "@/server/services/cart.service";
import { CheckoutError, checkoutUserCart } from "@/server/services/order.service";
import { createClient } from "@/utils/supabase/server";

export async function addToCartAction(productId: string, returnTo: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    redirect(`/login?next=${encodeURIComponent(safeInternalPath(returnTo))}`);
  }

  const result = await cartService.addProduct(productId, 1);
  revalidatePath("/");
  revalidatePath("/cart");
  revalidatePath("/collection");
  return result;
}

export async function mergeGuestCartAfterLoginAction() {
  await cartService.mergeGuestCartAfterAuth();
  revalidatePath("/");
  revalidatePath("/cart");
}

export async function setCartItemQuantityAction(cartItemId: string, quantity: number) {
  const result = await cartService.setLineQuantity(cartItemId, quantity);
  revalidatePath("/");
  revalidatePath("/cart");
  return result;
}

export async function removeCartItemAction(cartItemId: string) {
  const result = await cartService.removeLine(cartItemId);
  revalidatePath("/");
  revalidatePath("/cart");
  return result;
}

export async function placeOrderAction(): Promise<
  { ok: true; orderId: string } | { ok: false; error: "empty_cart" | "out_of_stock" | "unauthorized" }
> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { ok: false, error: "unauthorized" };
  }

  try {
    const order = await checkoutUserCart(user.id);
    revalidatePath("/");
    revalidatePath("/cart");
    revalidatePath("/orders");
    revalidatePath("/admin");
    return { ok: true, orderId: order.id };
  } catch (e) {
    if (e instanceof CheckoutError) {
      return { ok: false, error: e.code };
    }
    throw e;
  }
}

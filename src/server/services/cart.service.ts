import { cookies } from "next/headers";

import { LV_CART_SESSION_COOKIE } from "@/lib/cart-cookie";
import { prisma } from "@/lib/db";
import { createClient } from "@/utils/supabase/server";

const cartDetailInclude = {
  items: {
    include: {
      product: {
        include: {
          inventory: true,
          images: { take: 1, orderBy: { sortOrder: "asc" as const } },
        },
      },
    },
    orderBy: { id: "asc" as const },
  },
} as const;

async function getOptionalUserId(): Promise<string | null> {
  try {
    const supabase = await createClient();
    const { data } = await supabase.auth.getUser();
    return data.user?.id ?? null;
  } catch {
    return null;
  }
}

export type CartWithLines = NonNullable<Awaited<ReturnType<typeof cartService.getUserCartOrCreate>>>;

export const cartService = {
  /** Authenticated cart only (for add / checkout / cart page). */
  async getUserCartOrCreate(userId: string) {
    const cookieStore = await cookies();

    let cart = await prisma.cart.findFirst({
      where: { userId },
      include: cartDetailInclude,
    });
    if (cart) return cart;

    const sessionId = cookieStore.get(LV_CART_SESSION_COOKIE)?.value;
    if (sessionId) {
      const guest = await prisma.cart.findUnique({
        where: { sessionId },
        include: { items: true },
      });
      if (guest) {
        await prisma.cart.update({
          where: { id: guest.id },
          data: { userId, sessionId: null },
        });
        return prisma.cart.findUniqueOrThrow({
          where: { id: guest.id },
          include: cartDetailInclude,
        });
      }
    }

    return prisma.cart.create({
      data: { userId },
      include: cartDetailInclude,
    });
  },

  /** Cart for signed-in users only; guests get `null`. */
  async getExistingCart() {
    const userId = await getOptionalUserId();
    if (!userId) return null;
    return prisma.cart.findFirst({
      where: { userId },
      include: cartDetailInclude,
    });
  },

  async getItemCount(): Promise<number> {
    const userId = await getOptionalUserId();
    if (!userId) return 0;
    const cart = await prisma.cart.findFirst({
      where: { userId },
      include: { items: true },
    });
    if (!cart) return 0;
    return cart.items.reduce((n, i) => n + i.quantity, 0);
  },

  async mergeGuestCartAfterAuth() {
    const userId = await getOptionalUserId();
    if (!userId) return;
    const cookieStore = await cookies();
    const sessionId = cookieStore.get(LV_CART_SESSION_COOKIE)?.value;
    if (!sessionId) return;

    const guest = await prisma.cart.findUnique({
      where: { sessionId },
      include: { items: true },
    });
    if (!guest || guest.items.length === 0) return;

    const userCart = await prisma.cart.findFirst({
      where: { userId },
      include: { items: true },
    });

    if (!userCart) {
      await prisma.cart.update({
        where: { id: guest.id },
        data: { userId, sessionId: null },
      });
      return;
    }

    if (userCart.id === guest.id) return;

    await prisma.$transaction(async (tx) => {
      for (const line of guest.items) {
        const inv = await tx.inventory.findUnique({ where: { productId: line.productId } });
        const available = inv?.quantity ?? 0;
        const existing = await tx.cartItem.findUnique({
          where: { cartId_productId: { cartId: userCart.id, productId: line.productId } },
        });
        const combined = (existing?.quantity ?? 0) + line.quantity;
        const nextQty = Math.min(available, combined);
        if (nextQty < 1) continue;
        if (existing) {
          await tx.cartItem.update({
            where: { id: existing.id },
            data: { quantity: nextQty },
          });
        } else {
          await tx.cartItem.create({
            data: {
              cartId: userCart.id,
              productId: line.productId,
              quantity: nextQty,
            },
          });
        }
      }
      await tx.cart.delete({ where: { id: guest.id } });
    });
  },

  async addProduct(productId: string, quantity: number) {
    const userId = await getOptionalUserId();
    if (!userId) {
      return { ok: false as const, error: "auth_required" as const };
    }

    const cart = await this.getUserCartOrCreate(userId);
    const inv = await prisma.inventory.findUnique({ where: { productId } });
    const available = inv?.quantity ?? 0;
    if (available < 1) {
      return { ok: false as const, error: "out_of_stock" as const };
    }

    const existing = await prisma.cartItem.findUnique({
      where: { cartId_productId: { cartId: cart.id, productId } },
    });
    const nextQty = Math.min(available, (existing?.quantity ?? 0) + quantity);
    if (nextQty < 1) {
      return { ok: false as const, error: "out_of_stock" as const };
    }

    if (existing) {
      await prisma.cartItem.update({
        where: { id: existing.id },
        data: { quantity: nextQty },
      });
    } else {
      await prisma.cartItem.create({
        data: { cartId: cart.id, productId, quantity: nextQty },
      });
    }
    return { ok: true as const };
  },

  async setLineQuantity(cartItemId: string, quantity: number) {
    const userId = await getOptionalUserId();
    if (!userId) return { ok: false as const, error: "forbidden" as const };

    const line = await prisma.cartItem.findUnique({
      where: { id: cartItemId },
      include: { cart: true, product: { include: { inventory: true } } },
    });
    if (!line) return { ok: false as const, error: "not_found" as const };
    if (line.cart.userId !== userId) return { ok: false as const, error: "forbidden" as const };

    const available = line.product.inventory?.quantity ?? 0;
    if (quantity <= 0) {
      await prisma.cartItem.delete({ where: { id: cartItemId } });
      return { ok: true as const };
    }
    const next = Math.min(available, quantity);
    await prisma.cartItem.update({
      where: { id: cartItemId },
      data: { quantity: next },
    });
    return { ok: true as const };
  },

  async removeLine(cartItemId: string) {
    const userId = await getOptionalUserId();
    if (!userId) return { ok: false as const, error: "forbidden" as const };

    const line = await prisma.cartItem.findUnique({
      where: { id: cartItemId },
      include: { cart: true },
    });
    if (!line) return { ok: false as const, error: "not_found" as const };
    if (line.cart.userId !== userId) return { ok: false as const, error: "forbidden" as const };

    await prisma.cartItem.delete({ where: { id: cartItemId } });
    return { ok: true as const };
  },
};
